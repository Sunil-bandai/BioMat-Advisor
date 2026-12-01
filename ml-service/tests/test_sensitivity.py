import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routes.rank import router
from app.schemas import Candidate, Constraints, Properties, RankRequest, Weights
from app.sensitivity import compute_sensitivity
from app.topsis import rank_materials

ZERO = dict(yieldStrengthMPa=0, elasticModulusGPa=0, corrosionResistance=0, biocompatibility=0, costTier=0)
KEY = "k" * 32


def mat(material_id, name, **over):
    props = dict(yieldStrengthMPa=500, elasticModulusGPa=100, corrosionResistance=5, biocompatibility=5, costTier=3)
    props.update(over)
    return Candidate(materialId=material_id, name=name, strengthBasis="yield", properties=Properties(**props))


def run(candidates, **weights):
    req = RankRequest(candidates=candidates, weights=Weights(**{**ZERO, **weights}), constraints=Constraints())
    return compute_sensitivity(req, rank_materials(req))


def test_dominant_material_is_stable():
    a = mat("a", "A", yieldStrengthMPa=900, costTier=1)
    b = mat("b", "B", yieldStrengthMPa=300, costTier=5)
    s = run([a, b], yieldStrengthMPa=1, costTier=1)
    assert s.scenarios == 4
    assert s.topStable is True
    assert s.topStableIn == 4
    assert all(r.bestRank == r.worstRank for r in s.ranges)


def test_close_call_is_not_stable():
    # Hand-checked: A wins only when strength weight / cost weight is above about 1.15.
    # At equal weights B is first. Raising strength or lowering cost flips it (2 of 4 scenarios).
    a = mat("a", "A", yieldStrengthMPa=900, costTier=4)
    b = mat("b", "B", yieldStrengthMPa=300, costTier=1)
    s = run([a, b], yieldStrengthMPa=1, costTier=1)
    assert s.scenarios == 4
    assert s.topStableIn == 2
    assert s.topStable is False
    by_id = {r.materialId: r for r in s.ranges}
    assert by_id["b"].baseRank == 1
    assert (by_id["a"].bestRank, by_id["a"].worstRank) == (1, 2)


def test_single_active_criterion_returns_none():
    a = mat("a", "A", yieldStrengthMPa=900)
    b = mat("b", "B", yieldStrengthMPa=300)
    assert run([a, b], yieldStrengthMPa=1) is None


def test_single_candidate_returns_none():
    assert run([mat("a", "A")], yieldStrengthMPa=1, costTier=1) is None


def test_api_returns_sensitivity_only_when_asked(monkeypatch):
    monkeypatch.setenv("ML_INTERNAL_KEY", KEY)
    app = FastAPI()
    app.include_router(router)
    client = TestClient(app)
    props = dict(yieldStrengthMPa=3, elasticModulusGPa=100, corrosionResistance=5, biocompatibility=5, costTier=3)
    body = {
        "candidates": [
            {"materialId": "a", "name": "A", "strengthBasis": "yield", "properties": props},
            {"materialId": "b", "name": "B", "strengthBasis": "yield", "properties": {**props, "yieldStrengthMPa": 4, "costTier": 4}},
        ],
        "weights": {**ZERO, "yieldStrengthMPa": 3, "costTier": 1},
    }
    headers = {"x-internal-key": KEY}

    plain = client.post("/internal/rank", json=body, headers=headers).json()
    assert plain["sensitivity"] is None

    asked = client.post("/internal/rank", json={**body, "includeSensitivity": True}, headers=headers).json()
    assert asked["sensitivity"]["scenarios"] == 4
