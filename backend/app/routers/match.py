from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.schemas.match import MatchRequest, MatchResponse
from app.services.match_service import build_match_response

router = APIRouter()


@router.post("/match", response_model=MatchResponse)
def match_programs(
    payload: MatchRequest,
    db: Session = Depends(get_db),
) -> MatchResponse:
    """Compare the supplied answers with every recorded draft program."""
    return build_match_response(db, payload.answers)
