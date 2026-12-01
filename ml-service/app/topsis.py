import numpy as np

from app.schemas import Excluded, RankedItem, RankRequest, RankResponse, WeightsUsed

# (property key, direction). The team agreed these in Milestone 5; change them only with all members.
CRITERIA = [
    ("yieldStrengthMPa", "benefit"),    # higher is better
    ("elasticModulusGPa", "cost"),      # lower is better (less stress shielding). A simplification.
    ("corrosionResistance", "benefit"),
    ("biocompatibility", "benefit"),
    ("costTier", "cost"),               # tier 1 = cheapest
]
KEYS = [key for key, _ in CRITERIA]
IS_BENEFIT = np.array([direction == "benefit" for _, direction in CRITERIA])

LABELS = {
    "yieldStrengthMPa": "strength",
    "elasticModulusGPa": "low elastic modulus",
    "corrosionResistance": "corrosion resistance",
    "biocompatibility": "biocompatibility",
    "costTier": "low cost",
}

EPS = 1e-12


def topsis(matrix: np.ndarray, weights: np.ndarray, is_benefit: np.ndarray):
    """matrix: rows = materials, columns = criteria (all values > 0).
    Returns (closeness per material, weighted gap to the best value per material and criterion)."""
    norms = np.sqrt((matrix**2).sum(axis=0))        # vector normalization, one norm per column
    v = (matrix / norms) * weights                   # normalized, then weighted

    best = np.where(is_benefit, v.max(axis=0), v.min(axis=0))
    worst = np.where(is_benefit, v.min(axis=0), v.max(axis=0))

    d_best = np.sqrt(((v - best) ** 2).sum(axis=1))
    d_worst = np.sqrt(((v - worst) ** 2).sum(axis=1))
    denom = d_best + d_worst

    safe = np.where(denom > 0, denom, 1.0)
    closeness = np.where(denom > 0, d_worst / safe, 0.5)   # all identical: neutral 0.5
    gaps = np.abs(v - best)
    return closeness, gaps


def explain(gap_row: np.ndarray, weights_used: dict) -> str:
    active = [j for j, key in enumerate(KEYS) if weights_used[key] > 0]
    if len(active) == 1:
        return f"Ranked on a single criterion: {LABELS[KEYS[active[0]]]}."

    order = sorted(active, key=lambda j: gap_row[j])
    best_j, worst_j = order[0], order[-1]
    if gap_row[worst_j] - gap_row[best_j] < EPS and gap_row[best_j] < EPS:
        return "Matches the best candidate on every weighted criterion."
    if gap_row[best_j] < EPS:
        return (
            f"Best of the candidates on {LABELS[KEYS[best_j]]}; "
            f"furthest from the best on {LABELS[KEYS[worst_j]]}."
        )
    return (
        f"Closest to the best candidate on {LABELS[KEYS[best_j]]}; "
        f"furthest from it on {LABELS[KEYS[worst_j]]}."
    )


def rank_materials(req: RankRequest) -> RankResponse:
    raw = {key: getattr(req.weights, key) for key in KEYS}
    total = sum(raw.values())
    weights_used = {key: value / total for key, value in raw.items()}

    warnings: list[str] = []
    excluded: list[Excluded] = []
    kept = []

    min_strength = req.constraints.minYieldStrengthMPa
    for c in req.candidates:
        if req.strengthBasisFilter and c.strengthBasis != req.strengthBasisFilter:
            excluded.append(Excluded(
                materialId=c.materialId, name=c.name,
                reason=f"Strength is {c.strengthBasis}, not {req.strengthBasisFilter}",
            ))
            continue
        if min_strength is not None and c.properties.yieldStrengthMPa < min_strength:
            excluded.append(Excluded(
                materialId=c.materialId, name=c.name,
                reason=f"Strength {c.properties.yieldStrengthMPa:g} MPa is below the minimum {min_strength:g} MPa",
            ))
            continue
        kept.append(c)

    response = RankResponse(
        weightsUsed=WeightsUsed(**weights_used), excluded=excluded, ranking=[], warnings=warnings
    )
    # Pydantic copies lists it is given, so keep appending to the response's own list
    warnings = response.warnings

    if not kept:
        warnings.append("No material satisfies the constraints, so nothing could be ranked.")
        return response

    bases = sorted({c.strengthBasis for c in kept})
    if len(bases) > 1 and weights_used["yieldStrengthMPa"] > 0:
        warnings.append(
            "Strength values in this ranking come from different tests ("
            + ", ".join(bases)
            + "), so the strength criterion compares unlike quantities. "
            "Set a strength basis filter for a like-for-like comparison."
        )

    if len(kept) == 1:
        closeness = np.array([1.0])
        gaps = np.zeros((1, len(KEYS)))
        warnings.append("Only one material remains, so the closeness score is not meaningful.")
    else:
        matrix = np.array([[getattr(c.properties, k) for k in KEYS] for c in kept], dtype=float)
        weight_vector = np.array([weights_used[k] for k in KEYS])
        closeness, gaps = topsis(matrix, weight_vector, IS_BENEFIT)
        if np.ptp(closeness) < EPS:
            warnings.append("All remaining materials score the same on the weighted criteria.")

    # Highest closeness first. Ties (to 10 decimals) are broken by name, then id, for a stable order.
    order = sorted(
        range(len(kept)),
        key=lambda i: (-round(float(closeness[i]), 10), kept[i].name.lower(), kept[i].materialId),
    )
    response.ranking = [
        RankedItem(
            rank=position,
            materialId=kept[i].materialId,
            name=kept[i].name,
            closeness=round(float(closeness[i]), 6),
            explanation=explain(gaps[i], weights_used),
        )
        for position, i in enumerate(order, start=1)
    ]
    return response
