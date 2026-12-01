from typing import Optional

from app.schemas import MaterialRange, RankRequest, RankResponse, Sensitivity, Weights
from app.topsis import KEYS, rank_materials

# Each weight is multiplied by these factors, one at a time. 0.5 = "half as important", 1.5 = "50% more".
FACTORS = (0.5, 1.5)


def compute_sensitivity(req: RankRequest, base: RankResponse) -> Optional[Sensitivity]:
    """Re-rank with each weight raised and lowered, and report how far every material moves.
    Returns None when there is nothing to compare (fewer than 2 ranked materials, or a single weighted criterion)."""
    if len(base.ranking) < 2:
        return None

    normalized = base.weightsUsed.model_dump()
    active = [key for key in KEYS if normalized[key] > 0]
    if len(active) < 2:
        return None  # with one criterion, scaling its weight changes nothing

    best = {item.materialId: item.rank for item in base.ranking}
    worst = dict(best)
    top_id = base.ranking[0].materialId
    scenarios = 0
    top_same = 0

    for key in active:
        for factor in FACTORS:
            changed = dict(normalized)
            changed[key] *= factor  # the service re-normalizes, so no need to rescale here
            variant = req.model_copy(update={"weights": Weights(**changed), "includeSensitivity": False})
            result = rank_materials(variant)
            scenarios += 1
            if result.ranking[0].materialId == top_id:
                top_same += 1
            for item in result.ranking:
                best[item.materialId] = min(best[item.materialId], item.rank)
                worst[item.materialId] = max(worst[item.materialId], item.rank)

    ranges = [
        MaterialRange(
            materialId=item.materialId,
            name=item.name,
            baseRank=item.rank,
            bestRank=best[item.materialId],
            worstRank=worst[item.materialId],
        )
        for item in base.ranking
    ]
    return Sensitivity(
        scenarios=scenarios,
        topStableIn=top_same,
        topStable=top_same == scenarios,
        ranges=ranges,
        note=(
            f"Each weight above zero was raised and lowered by 50%, one at a time ({scenarios} scenarios). "
            "This shows how much the result depends on the weights. It does not show uncertainty in the data."
        ),
    )
