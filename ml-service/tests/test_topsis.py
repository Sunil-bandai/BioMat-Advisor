import math
import random

import pytest
from pydantic import ValidationError

from app.schemas import Candidate, Constraints, Properties, RankRequest, Weights
from app.topsis import CRITERIA, KEYS, rank_materials

ZERO = dict(yieldStrengthMPa=0, elasticModulusGPa=0, corrosionResistance=0, biocompatibility=0, costTier=0)


def mat(material_id, name, basis="yield", **over):
    props = dict(yieldStrengthMPa=500, elasticModulusGPa=100, corrosionResistance=5, biocompatibility=5, costTier=3)
    props.update(over)
    return Candidate(materialId=material_id, name=name, strengthBasis=basis, properties=Properties(**props))


def make_request(candidates, constraints=None, basis=None, **weights):
    w = {**ZERO, **weights}
    return RankRequest(
        candidates=candidates,
        weights=Weights(**w),
        constraints=Constraints(minYieldStrengthMPa=constraints) if constraints is not None else Constraints(),
        strengthBasisFilter=basis,
    )


def by_id(result):
    return {item.materialId: item for item in result.ranking}


def naive_closeness(cands, weights):
    """A slow, loop-only TOPSIS used to cross-check the numpy version."""
    total = sum(weights.values())
    w = [weights[k] / total for k in KEYS]
    benefit = [d == "benefit" for _, d in CRITERIA]
    n, m = len(cands), len(KEYS)
    x = [[getattr(c.properties, k) for k in KEYS] for c in cands]
    norms = [math.sqrt(sum(x[i][j] ** 2 for i in range(n))) for j in range(m)]
    v = [[w[j] * x[i][j] / norms[j] for j in range(m)] for i in range(n)]
    best = [(max if benefit[j] else min)(v[i][j] for i in range(n)) for j in range(m)]
    worst = [(min if benefit[j] else max)(v[i][j] for i in range(n)) for j in range(m)]
    out = {}
    for i in range(n):
        d_best = math.sqrt(sum((v[i][j] - best[j]) ** 2 for j in range(m)))
        d_worst = math.sqrt(sum((v[i][j] - worst[j]) ** 2 for j in range(m)))
        out[cands[i].materialId] = d_worst / (d_best + d_worst)
    return out


def test_hand_calculated_example():
    a = mat("a", "A", yieldStrengthMPa=3, costTier=3)
    b = mat("b", "B", yieldStrengthMPa=4, costTier=4)
    result = rank_materials(make_request([a, b], yieldStrengthMPa=3, costTier=1))
    scores = by_id(result)
    assert scores["b"].closeness == pytest.approx(0.75, abs=1e-6)
    assert scores["a"].closeness == pytest.approx(0.25, abs=1e-6)
    assert [item.materialId for item in result.ranking] == ["b", "a"]
    assert result.weightsUsed.yieldStrengthMPa == pytest.approx(0.75)
    assert result.weightsUsed.costTier == pytest.approx(0.25)


def test_weights_scale_invariant():
    cands = [
        mat("a", "A", yieldStrengthMPa=900, costTier=4),
        mat("b", "B", yieldStrengthMPa=300, costTier=1, biocompatibility=8),
        mat("c", "C", yieldStrengthMPa=600, costTier=2, corrosionResistance=9),
    ]
    small = rank_materials(make_request(cands, yieldStrengthMPa=1, costTier=2, biocompatibility=1))
    large = rank_materials(make_request(cands, yieldStrengthMPa=10, costTier=20, biocompatibility=10))
    assert [i.materialId for i in small.ranking] == [i.materialId for i in large.ranking]
    for item in small.ranking:
        assert by_id(large)[item.materialId].closeness == pytest.approx(item.closeness, abs=1e-6)


def test_matches_naive_reference():
    rng = random.Random(42)
    cands = [
        mat(
            f"m{i}", f"Material {i}",
            yieldStrengthMPa=rng.uniform(50, 1500),
            elasticModulusGPa=rng.uniform(1, 300),
            corrosionResistance=rng.randint(1, 10),
            biocompatibility=rng.randint(1, 10),
            costTier=rng.randint(1, 5),
        )
        for i in range(8)
    ]
    weights = {k: rng.uniform(0.5, 5) for k in KEYS}
    result = rank_materials(make_request(cands, **weights))
    expected = naive_closeness(cands, weights)
    for material_id, value in expected.items():
        assert by_id(result)[material_id].closeness == pytest.approx(value, abs=1e-6)


def test_min_strength_constraint_excludes():
    cands = [
        mat("a", "A", yieldStrengthMPa=300),
        mat("b", "B", yieldStrengthMPa=500, costTier=2),
        mat("c", "C", yieldStrengthMPa=700, costTier=4),
    ]
    result = rank_materials(make_request(cands, constraints=400, yieldStrengthMPa=1, costTier=1))
    assert [e.materialId for e in result.excluded] == ["a"]
    assert "below" in result.excluded[0].reason
    assert len(result.ranking) == 2


def test_basis_filter_excludes_other_bases():
    cands = [
        mat("a", "A", basis="yield", costTier=1),
        mat("b", "B", basis="flexural", costTier=2),
        mat("c", "C", basis="yield", costTier=4),
    ]
    result = rank_materials(make_request(cands, basis="yield", yieldStrengthMPa=1, costTier=1))
    assert [e.materialId for e in result.excluded] == ["b"]
    assert {i.materialId for i in result.ranking} == {"a", "c"}
    assert result.warnings == []


def test_mixed_basis_warns_when_strength_matters():
    cands = [mat("a", "A", basis="yield"), mat("b", "B", basis="flexural", costTier=2)]
    result = rank_materials(make_request(cands, yieldStrengthMPa=1, costTier=1))
    assert any("different tests" in w for w in result.warnings)


def test_no_warning_when_strength_weight_is_zero():
    cands = [mat("a", "A", basis="yield"), mat("b", "B", basis="flexural", costTier=2)]
    result = rank_materials(make_request(cands, costTier=1))
    assert result.warnings == []


def test_single_candidate():
    result = rank_materials(make_request([mat("a", "A")], yieldStrengthMPa=1))
    assert len(result.ranking) == 1
    assert result.ranking[0].closeness == 1.0
    assert result.warnings


def test_all_excluded_returns_empty_ranking():
    cands = [mat("a", "A"), mat("b", "B", costTier=2)]
    result = rank_materials(make_request(cands, constraints=10000, yieldStrengthMPa=1))
    assert result.ranking == []
    assert len(result.excluded) == 2
    assert result.warnings


def test_ties_sorted_by_name():
    cands = [mat("b", "beta"), mat("a", "Alpha")]
    result = rank_materials(make_request(cands, yieldStrengthMPa=1, costTier=1))
    assert [i.name for i in result.ranking] == ["Alpha", "beta"]
    assert [i.rank for i in result.ranking] == [1, 2]


def test_zero_weights_rejected():
    with pytest.raises(ValidationError):
        Weights(**ZERO)


def test_dominant_material_ranks_first():
    best = mat("a", "A", yieldStrengthMPa=900, elasticModulusGPa=50, corrosionResistance=9, biocompatibility=9, costTier=1)
    worst = mat("b", "B", yieldStrengthMPa=300, elasticModulusGPa=200, corrosionResistance=5, biocompatibility=5, costTier=5)
    result = rank_materials(make_request(
        [worst, best], yieldStrengthMPa=1, elasticModulusGPa=1, corrosionResistance=1, biocompatibility=1, costTier=1,
    ))
    assert result.ranking[0].materialId == "a"
    assert result.ranking[0].closeness == pytest.approx(1.0, abs=1e-6)
    assert by_id(result)["b"].closeness == pytest.approx(0.0, abs=1e-6)
