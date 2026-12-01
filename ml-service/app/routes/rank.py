from fastapi import APIRouter, Depends

from app.schemas import RankRequest, RankResponse
from app.security import require_internal_key
from app.sensitivity import compute_sensitivity
from app.topsis import rank_materials

# Every route in this router needs the shared internal key
router = APIRouter(dependencies=[Depends(require_internal_key)])


@router.post("/internal/rank", response_model=RankResponse)
def rank(request: RankRequest) -> RankResponse:
    result = rank_materials(request)
    if request.includeSensitivity:
        result.sensitivity = compute_sensitivity(request, result)
    return result
