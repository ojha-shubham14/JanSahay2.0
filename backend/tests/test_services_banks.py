"""Tests for curated bank matching, distance and Overpass lookup helpers."""

from typing import Any
from urllib.parse import parse_qs

import httpx
import pytest
from pydantic import ValidationError

from app.core.errors import ApiError
from app.schemas.bank import NearbyBanksRequest
from app.services.bank_catalog import (
    SCHEME_BANK_LISTS,
    haversine_km,
    match_curated_bank,
    normalize_bank_text,
)
from app.services.bank_service import (
    BANK_LOOKUP_USER_AGENT,
    BankLookupUnavailableError,
    build_branches,
    build_overpass_query,
    find_nearby_banks,
    query_overpass,
)

EXPECTED_PM_VIDYALAXMI_BANKS = [
    "State Bank of India",
    "Punjab National Bank",
    "Bank of Baroda",
    "Canara Bank",
    "Bank of India",
    "Bank of Maharashtra",
    "Indian Bank",
    "Central Bank of India",
    "Indian Overseas Bank",
    "Union Bank of India",
    "UCO Bank",
    "Punjab & Sind Bank",
    "HDFC Bank",
    "ICICI Bank",
    "Federal Bank",
    "Axis Bank",
    "Jammu & Kashmir Bank",
    "Kerala Gramin Bank",
]

SCHEME = SCHEME_BANK_LISTS["pm-vidyalaxmi"]


def test_pm_vidyalaxmi_catalog_matches_the_official_archived_list() -> None:
    assert [bank.name for bank in SCHEME.banks] == EXPECTED_PM_VIDYALAXMI_BANKS
    assert len(SCHEME.banks) == 18
    assert len({bank.education_loan_url for bank in SCHEME.banks}) == 18
    assert all(
        bank.education_loan_url.startswith("https://")
        for bank in SCHEME.banks
    )
    assert SCHEME.source_label == (
        "PM-Vidyalaxmi portal bank list (Wayback Machine, 18 May 2025)"
    )
    assert (
        "web.archive.org/web/20250518032815/"
        "https://pmvidyalaxmi.co.in/Index.aspx"
    ) in SCHEME.source_url


def test_normalize_bank_text_expands_ampersands_and_punctuation() -> None:
    assert normalize_bank_text("  Punjab & Sind Bank  ") == "punjab and sind bank"
    assert normalize_bank_text("J&K Bank") == "j and k bank"
    assert normalize_bank_text("HDFC Bank - Karol Bagh") == (
        "hdfc bank karol bagh"
    )
    assert normalize_bank_text("   ") == ""


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("State Bank of India", "State Bank of India"),
        ("SBI Green Park Branch", "State Bank of India"),
        ("Punjab National Bank", "Punjab National Bank"),
        ("PNB, Connaught Place", "Punjab National Bank"),
        ("Bank of Baroda", "Bank of Baroda"),
        ("BOB Branch", "Bank of Baroda"),
        ("Canara Bank", "Canara Bank"),
        ("Bank of India", "Bank of India"),
        ("Bank of Maharashtra", "Bank of Maharashtra"),
        ("Indian Bank", "Indian Bank"),
        ("Central Bank of India", "Central Bank of India"),
        ("Indian Overseas Bank", "Indian Overseas Bank"),
        ("Union Bank of India", "Union Bank of India"),
        ("UCO Bank", "UCO Bank"),
        ("Punjab & Sind Bank", "Punjab & Sind Bank"),
        ("HDFC Bank", "HDFC Bank"),
        ("ICICI Bank", "ICICI Bank"),
        ("Federal Bank", "Federal Bank"),
        ("Axis Bank", "Axis Bank"),
        ("Jammu & Kashmir Bank", "Jammu & Kashmir Bank"),
        ("J&K Bank", "Jammu & Kashmir Bank"),
        ("JK Bank", "Jammu & Kashmir Bank"),
        ("Kerala Gramin Bank", "Kerala Gramin Bank"),
    ],
)
def test_match_curated_bank_accepts_official_names_and_aliases(
    value: str,
    expected: str,
) -> None:
    bank = match_curated_bank(value, SCHEME)

    assert bank is not None
    assert bank.name == expected


@pytest.mark.parametrize(
    "value",
    [
        "South Indian Bank",
        "State Bank of Pakistan",
        "RBL Bank",
        "Kotak Mahindra Bank",
        "Bandhan Bank",
        "Unknown Cooperative Bank",
        "",
        "   ",
    ],
)
def test_match_curated_bank_rejects_unknown_or_only_similar_names(
    value: str,
) -> None:
    assert match_curated_bank(value, SCHEME) is None


def test_ambiguous_looking_names_match_only_their_own_bank() -> None:
    south_indian = match_curated_bank("South Indian Bank", SCHEME)
    indian = match_curated_bank("Indian Bank", SCHEME)
    overseas = match_curated_bank("Indian Overseas Bank", SCHEME)
    sind = match_curated_bank("Punjab & Sind Bank", SCHEME)
    national = match_curated_bank("Punjab National Bank", SCHEME)
    maharashtra = match_curated_bank("Bank of Maharashtra", SCHEME)
    baroda = match_curated_bank("Bank of Baroda", SCHEME)

    assert south_indian is None
    assert indian is not None and indian.name == "Indian Bank"
    assert overseas is not None and overseas.name == "Indian Overseas Bank"
    assert sind is not None and sind.name == "Punjab & Sind Bank"
    assert national is not None and national.name == "Punjab National Bank"
    assert maharashtra is not None and maharashtra.name == "Bank of Maharashtra"
    assert baroda is not None and baroda.name == "Bank of Baroda"


def test_haversine_zero_and_one_degree() -> None:
    assert haversine_km(28.6315, 77.2167, 28.6315, 77.2167) == pytest.approx(
        0.0
    )
    assert haversine_km(0.0, 0.0, 1.0, 0.0) == pytest.approx(111.195, abs=0.01)
    assert haversine_km(0.0, 0.0, 0.0, 1.0) == pytest.approx(111.195, abs=0.01)
    assert haversine_km(28.6315, 77.2167, 28.6400, 77.2167) == pytest.approx(
        haversine_km(28.6400, 77.2167, 28.6315, 77.2167)
    )


def test_build_overpass_query_finds_banks_and_centres_ways() -> None:
    query = build_overpass_query(28.6315, 77.2167, 10000)
    assert query == (
        "[out:json][timeout:25];"
        'nwr["amenity"="bank"]'
        "(around:10000,28.631500,77.216700);"
        "out center;"
    )


def _raw_elements() -> list[dict[str, Any]]:
    return [
        {
            "type": "node",
            "id": 101,
            "lat": 28.6315,
            "lon": 77.2167,
            "tags": {
                "amenity": "bank",
                "name": "State Bank of India",
                "brand": "State Bank of India",
                "addr:housenumber": "1",
                "addr:street": "Outer Circle",
                "addr:city": "New Delhi",
                "addr:postcode": "110001",
                "opening_hours": "Mo-Sa 10:00-17:00",
            },
        },
        {
            "type": "way",
            "id": 202,
            "center": {"lat": 28.6340, "lon": 77.2167},
            "tags": {
                "amenity": "bank",
                "name": "PNB Branch",
                "brand": "PNB",
                "branch": "Connaught Place",
                "addr:full": "Block A, Connaught Place",
            },
        },
        {
            "type": "node",
            "id": 303,
            "lat": 28.6500,
            "lon": 77.2300,
            "tags": {
                "amenity": "bank",
                "name": "HDFC Bank - Karol Bagh",
                "brand": "HDFC Bank",
                "addr:street": "Ajmal Khan Road",
                "addr:street:2": "Ignored",
                "addr:city": "New Delhi",
            },
        },
        {
            "type": "node",
            "id": 404,
            "lat": 28.6450,
            "lon": 77.2167,
            "tags": {
                "amenity": "bank",
                "name": "Indian Overseas Bank",
                "brand": "Indian Overseas Bank",
            },
        },
        {
            "type": "node",
            "id": 505,
            "lat": 28.6317,
            "lon": 77.2169,
            "tags": {
                "amenity": "bank",
                "name": "South Indian Bank",
                "brand": "South Indian Bank",
            },
        },
        {
            "type": "node",
            "id": 606,
            "tags": {
                "amenity": "bank",
                "name": "HDFC Bank",
            },
        },
        {
            "type": "node",
            "id": 707,
            "lat": 28.6320,
            "lon": 77.2170,
            "tags": {"amenity": "bank"},
        },
        {
            "type": "node",
            "id": "bad-id",
            "lat": 28.6320,
            "lon": 77.2170,
            "tags": {"amenity": "bank", "name": "HDFC Bank"},
        },
        "not-an-element",
    ]


def test_build_branches_matches_official_banks_and_formats_fields() -> None:
    branches = build_branches(
        _raw_elements(),
        SCHEME,
        28.6315,
        77.2167,
        10,
    )

    assert [branch.osm_id for branch in branches] == [101, 202, 404, 303]
    sbi = branches[0]
    assert sbi.model_dump() == {
        "osm_type": "node",
        "osm_id": 101,
        "bank_name": "State Bank of India",
        "branch_name": None,
        "address": "1, Outer Circle, New Delhi, 110001",
        "opening_hours": "Mo-Sa 10:00-17:00",
        "latitude": 28.6315,
        "longitude": 77.2167,
        "distance_km": 0.0,
        "osm_url": "https://www.openstreetmap.org/node/101",
    }
    pnb = branches[1]
    assert pnb.osm_type == "way"
    assert pnb.bank_name == "Punjab National Bank"
    assert pnb.branch_name == "Connaught Place"
    assert pnb.address == "Block A, Connaught Place"
    assert pnb.distance_km == round(
        haversine_km(28.6315, 77.2167, 28.6340, 77.2167), 2
    )
    assert pnb.osm_url == "https://www.openstreetmap.org/way/202"
    iob = branches[2]
    assert iob.bank_name == "Indian Overseas Bank"
    assert iob.branch_name is None
    assert iob.address is None
    hdfc = branches[3]
    assert hdfc.bank_name == "HDFC Bank"
    assert hdfc.branch_name == "HDFC Bank - Karol Bagh"
    assert hdfc.address == "Ajmal Khan Road, New Delhi"
    assert hdfc.opening_hours is None


def test_build_branches_sorts_before_rounding_and_applies_limit() -> None:
    elements = [
        {
            "type": "node",
            "id": index,
            "lat": 28.6315 + index * 0.001,
            "lon": 77.2167,
            "tags": {"amenity": "bank", "name": "State Bank of India"},
        }
        for index in [3, 1, 2]
    ]
    branches = build_branches(elements, SCHEME, 28.6315, 77.2167, 2)

    assert [branch.osm_id for branch in branches] == [1, 2]
    assert branches[0].distance_km < branches[1].distance_km


def test_find_nearby_banks_uses_transport_and_returns_response_shape() -> None:
    requests: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        return httpx.Response(200, json={"elements": _raw_elements()})

    payload = NearbyBanksRequest(
        scheme_slug="pm-vidyalaxmi",
        latitude=28.6315,
        longitude=77.2167,
        limit=2,
    )
    response = find_nearby_banks(
        payload,
        transport=httpx.MockTransport(handler),
    )

    assert len(requests) == 1
    assert requests[0].method == "POST"
    assert response.scheme_slug == "pm-vidyalaxmi"
    assert response.scheme_name == "PM-Vidyalaxmi"
    assert response.radius_meters == 10000
    assert [branch.osm_id for branch in response.branches] == [101, 202]
    assert response.source.url == SCHEME.source_url
    assert "OpenStreetMap" in response.disclaimer
    assert "does not confirm" in response.disclaimer


def test_find_nearby_banks_rejects_unknown_scheme_without_calling_overpass() -> None:
    called = False

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal called
        called = True
        return httpx.Response(200, json={"elements": []})

    payload = NearbyBanksRequest(
        scheme_slug="not-a-scheme",
        latitude=28.6315,
        longitude=77.2167,
    )
    with pytest.raises(ApiError) as caught:
        find_nearby_banks(
            payload,
            transport=httpx.MockTransport(handler),
        )

    assert caught.value.status_code == 404
    assert caught.value.code == "scheme_bank_list_not_found"
    assert called is False


def test_find_nearby_banks_maps_overpass_failure_to_api_error() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(504, text="gateway timeout")

    payload = NearbyBanksRequest(
        scheme_slug="pm-vidyalaxmi",
        latitude=28.6315,
        longitude=77.2167,
    )
    with pytest.raises(ApiError) as caught:
        find_nearby_banks(
            payload,
            transport=httpx.MockTransport(handler),
        )

    assert caught.value.status_code == 503
    assert caught.value.code == "bank_lookup_unavailable"
    assert caught.value.fields == {}


def test_query_overpass_falls_back_after_status_and_transport_errors() -> None:
    endpoints = [
        "https://one.example/interpreter",
        "https://two.example/interpreter",
        "https://three.example/interpreter",
    ]
    requests: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        if len(requests) == 1:
            return httpx.Response(504)
        if len(requests) == 2:
            raise httpx.ReadTimeout("timed out", request=request)
        return httpx.Response(200, json={"elements": [{"type": "node", "id": 1}]})

    elements = query_overpass(
        28.6315,
        77.2167,
        5000,
        endpoints=endpoints,
        transport=httpx.MockTransport(handler),
    )

    assert elements == [{"type": "node", "id": 1}]
    assert [str(request.url) for request in requests] == endpoints
    for request in requests:
        assert request.method == "POST"
        assert request.headers["User-Agent"] == BANK_LOOKUP_USER_AGENT
        form = parse_qs(request.content.decode())
        assert form["data"] == [
            build_overpass_query(28.6315, 77.2167, 5000)
        ]


def test_query_overpass_skips_bad_json_and_missing_elements() -> None:
    endpoints = [
        "https://one.example/interpreter",
        "https://two.example/interpreter",
        "https://three.example/interpreter",
    ]
    responses = iter(
        [
            httpx.Response(200, text="not json"),
            httpx.Response(200, json={"elements": "not a list"}),
            httpx.Response(200, json={"elements": []}),
        ]
    )

    def handler(request: httpx.Request) -> httpx.Response:
        return next(responses)

    elements = query_overpass(
        0.0,
        0.0,
        1000,
        endpoints=endpoints,
        transport=httpx.MockTransport(handler),
    )

    assert elements == []


def test_query_overpass_raises_when_every_endpoint_fails() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(502)

    with pytest.raises(BankLookupUnavailableError):
        query_overpass(
            28.6315,
            77.2167,
            1000,
            endpoints=["https://one.example/interpreter"],
            transport=httpx.MockTransport(handler),
        )


def test_request_schema_rejects_non_finite_coordinates() -> None:
    with pytest.raises(ValidationError):
        NearbyBanksRequest(
            scheme_slug="pm-vidyalaxmi",
            latitude=float("nan"),
            longitude=77.2167,
        )
    with pytest.raises(ValidationError):
        NearbyBanksRequest(
            scheme_slug="pm-vidyalaxmi",
            latitude=28.6315,
            longitude=float("inf"),
        )
