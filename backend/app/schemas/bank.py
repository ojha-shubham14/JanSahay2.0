"""Request and response shapes for the nearby bank-branch lookup."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

OsmElementType = Literal["node", "way", "relation"]


class NearbyBanksRequest(BaseModel):
    """Location and scheme for a branch lookup.

    Coordinates are sent in the POST body so they do not appear in URLs or
    access logs.
    """

    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    scheme_slug: str = Field(
        min_length=1,
        max_length=80,
        pattern=r"^[a-z0-9-]+$",
    )
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    radius_meters: int = Field(default=10000, ge=500, le=25000)
    limit: int = Field(default=8, ge=1, le=20)


class BankBranchOut(BaseModel):
    """One nearby branch of a bank on the official scheme list."""

    osm_type: OsmElementType
    osm_id: int
    bank_name: str
    branch_name: str | None
    address: str | None
    opening_hours: str | None
    latitude: float
    longitude: float
    distance_km: float
    osm_url: str


class BankListSourceOut(BaseModel):
    """Where the curated official bank list came from."""

    label: str
    url: str


class NearbyBanksResponse(BaseModel):
    """Nearest matching branches, with source and disclaimer."""

    scheme_slug: str
    scheme_name: str
    radius_meters: int
    branches: list[BankBranchOut]
    source: BankListSourceOut
    disclaimer: str
