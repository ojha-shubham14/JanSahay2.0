from fastapi import APIRouter

from app.schemas.bank import NearbyBanksRequest, NearbyBanksResponse
from app.services.bank_service import find_nearby_banks

router = APIRouter()


@router.post("/banks/nearby", response_model=NearbyBanksResponse)
def nearby_banks(payload: NearbyBanksRequest) -> NearbyBanksResponse:
    """Find branches of official scheme banks near the supplied location."""
    return find_nearby_banks(payload)
