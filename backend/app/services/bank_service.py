"""Find nearby branches of official scheme banks using OpenStreetMap.

The user's coordinates are used only for the Overpass request and distance
calculation. They are never stored, logged or echoed in error messages.
"""

from collections.abc import Iterable, Mapping, Sequence
from typing import Any

import httpx

from app.config import settings
from app.core.errors import ApiError
from app.schemas.bank import (
    BankBranchOut,
    BankListSourceOut,
    NearbyBanksRequest,
    NearbyBanksResponse,
    OsmElementType,
)
from app.services.bank_catalog import (
    SCHEME_BANK_LISTS,
    CuratedBank,
    SchemeBankList,
    bank_lookup_disclaimer,
    haversine_km,
    match_curated_bank,
    normalize_bank_text,
)

BANK_LOOKUP_USER_AGENT = "JanSahay/1.0 bank-branch-finder"

_ADDRESS_KEYS = (
    "addr:housenumber",
    "addr:street",
    "addr:suburb",
    "addr:place",
    "addr:city",
    "addr:district",
    "addr:state",
    "addr:postcode",
)
_BANK_TAG_KEYS = (
    "brand",
    "name",
    "operator",
    "official_name",
    "short_name",
    "alt_name",
)


class BankLookupUnavailableError(Exception):
    """No Overpass endpoint returned usable branch data."""


def _configured_endpoints() -> list[str]:
    return [
        endpoint.strip()
        for endpoint in settings.BANK_LOOKUP_OVERPASS_URLS.split(",")
        if endpoint.strip()
    ]


def build_overpass_query(
    latitude: float,
    longitude: float,
    radius_meters: int,
) -> str:
    """Build the Overpass QL query for banks around one point."""
    return (
        "[out:json][timeout:25];"
        'nwr["amenity"="bank"]'
        f"(around:{radius_meters},{latitude:.6f},{longitude:.6f});"
        "out center;"
    )


def query_overpass(
    latitude: float,
    longitude: float,
    radius_meters: int,
    *,
    endpoints: Sequence[str] | None = None,
    transport: httpx.BaseTransport | None = None,
    timeout: float | None = None,
) -> list[Any]:
    """Return raw OSM elements from the first Overpass endpoint that works."""
    urls = list(endpoints) if endpoints is not None else _configured_endpoints()
    if not urls:
        raise BankLookupUnavailableError("No Overpass endpoints are configured.")

    query = build_overpass_query(latitude, longitude, radius_meters)
    request_timeout = (
        timeout if timeout is not None else settings.BANK_LOOKUP_TIMEOUT_SECONDS
    )
    with httpx.Client(
        timeout=request_timeout,
        headers={"User-Agent": BANK_LOOKUP_USER_AGENT},
        follow_redirects=True,
        transport=transport,
    ) as client:
        for endpoint in urls:
            try:
                response = client.post(endpoint, data={"data": query})
            except httpx.HTTPError:
                continue
            if response.status_code != 200:
                continue
            try:
                payload = response.json()
            except ValueError:
                continue
            if not isinstance(payload, dict):
                continue
            elements = payload.get("elements")
            if not isinstance(elements, list):
                continue
            return elements

    raise BankLookupUnavailableError("All Overpass endpoints failed.")


def _clean_text(value: object) -> str | None:
    if isinstance(value, str):
        stripped = value.strip()
        if stripped:
            return stripped
    return None


def _osm_type(value: object) -> OsmElementType | None:
    if value == "node":
        return "node"
    if value == "way":
        return "way"
    if value == "relation":
        return "relation"
    return None


def _element_coordinates(element: Mapping[str, Any]) -> tuple[float, float] | None:
    raw_latitude = element.get("lat")
    raw_longitude = element.get("lon")
    if raw_latitude is None or raw_longitude is None:
        center = element.get("center")
        if isinstance(center, Mapping):
            raw_latitude = center.get("lat")
            raw_longitude = center.get("lon")
    if isinstance(raw_latitude, bool) or isinstance(raw_longitude, bool):
        return None
    try:
        latitude = float(raw_latitude)
        longitude = float(raw_longitude)
    except (TypeError, ValueError):
        return None
    if not (
        -90.0 <= latitude <= 90.0
        and -180.0 <= longitude <= 180.0
    ):
        return None
    return latitude, longitude


def _matched_bank(
    tags: Mapping[str, Any],
    scheme: SchemeBankList,
) -> CuratedBank | None:
    for key in _BANK_TAG_KEYS:
        value = _clean_text(tags.get(key))
        if value is None:
            continue
        bank = match_curated_bank(value, scheme)
        if bank is not None:
            return bank
    return None


def _branch_name(tags: Mapping[str, Any], bank: CuratedBank) -> str | None:
    branch = _clean_text(tags.get("branch"))
    if branch is not None:
        return branch
    name = _clean_text(tags.get("name"))
    if name is None:
        return None
    if normalize_bank_text(name) in bank.aliases:
        return None
    return name


def _format_address(tags: Mapping[str, Any]) -> str | None:
    full = _clean_text(tags.get("addr:full"))
    if full is not None:
        return full
    parts: list[str] = []
    seen: set[str] = set()
    for key in _ADDRESS_KEYS:
        value = _clean_text(tags.get(key))
        if value is None:
            continue
        marker = value.casefold()
        if marker in seen:
            continue
        seen.add(marker)
        parts.append(value)
    return ", ".join(parts) if parts else None


def _branch_from_element(
    element: object,
    scheme: SchemeBankList,
    origin_latitude: float,
    origin_longitude: float,
) -> tuple[float, BankBranchOut] | None:
    if not isinstance(element, Mapping):
        return None
    osm_type = _osm_type(element.get("type"))
    if osm_type is None:
        return None
    osm_id = element.get("id")
    if isinstance(osm_id, bool) or not isinstance(osm_id, int):
        return None
    tags = element.get("tags")
    if not isinstance(tags, Mapping):
        return None
    bank = _matched_bank(tags, scheme)
    if bank is None:
        return None
    coordinates = _element_coordinates(element)
    if coordinates is None:
        return None
    latitude, longitude = coordinates
    distance = haversine_km(
        origin_latitude,
        origin_longitude,
        latitude,
        longitude,
    )
    branch = BankBranchOut(
        osm_type=osm_type,
        osm_id=osm_id,
        bank_name=bank.name,
        branch_name=_branch_name(tags, bank),
        address=_format_address(tags),
        opening_hours=_clean_text(tags.get("opening_hours")),
        latitude=latitude,
        longitude=longitude,
        distance_km=round(distance, 2),
        osm_url=f"https://www.openstreetmap.org/{osm_type}/{osm_id}",
    )
    return distance, branch


def build_branches(
    elements: Iterable[object],
    scheme: SchemeBankList,
    origin_latitude: float,
    origin_longitude: float,
    limit: int,
) -> list[BankBranchOut]:
    """Match, measure, sort and cap branches from raw OSM elements."""
    rows: list[tuple[float, str, str, int, BankBranchOut]] = []
    for element in elements:
        built = _branch_from_element(
            element,
            scheme,
            origin_latitude,
            origin_longitude,
        )
        if built is None:
            continue
        distance, branch = built
        rows.append(
            (
                distance,
                branch.bank_name.casefold(),
                branch.osm_type,
                branch.osm_id,
                branch,
            )
        )
    rows.sort(key=lambda row: row[:4])
    return [row[4] for row in rows[:limit]]


def find_nearby_banks(
    payload: NearbyBanksRequest,
    *,
    transport: httpx.BaseTransport | None = None,
) -> NearbyBanksResponse:
    """Look up branches for a scheme and return the nearest matches."""
    scheme = SCHEME_BANK_LISTS.get(payload.scheme_slug)
    if scheme is None:
        raise ApiError(
            404,
            "scheme_bank_list_not_found",
            "No verified bank list is available for this scheme yet.",
        )
    try:
        elements = query_overpass(
            payload.latitude,
            payload.longitude,
            payload.radius_meters,
            transport=transport,
        )
    except BankLookupUnavailableError:
        raise ApiError(
            503,
            "bank_lookup_unavailable",
            "Could not look up nearby branches right now. Please try again.",
        ) from None

    branches = build_branches(
        elements,
        scheme,
        payload.latitude,
        payload.longitude,
        payload.limit,
    )
    return NearbyBanksResponse(
        scheme_slug=scheme.scheme_slug,
        scheme_name=scheme.scheme_name,
        radius_meters=payload.radius_meters,
        branches=branches,
        source=BankListSourceOut(
            label=scheme.source_label,
            url=scheme.source_url,
        ),
        disclaimer=bank_lookup_disclaimer(scheme.scheme_name),
    )
