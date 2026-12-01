import copy

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.dataset import aggregate_dataset
from app.routes.rank import router

KEY = "k" * 32
PROPS = dict(yieldStrengthMPa=3, elasticModulusGPa=100, corrosionResistance=5, biocompatibility=5, costTier=3)

BODY = {
    "candidates": [
        {"materialId": "a", "name": "A", "strengthBasis": "yield", "properties": PROPS},
        {"materialId": "b", "name": "B", "strengthBasis": "yield", "properties": {**PROPS, "yieldStrengthMPa": 4, "costTier": 4}},
    ],
    "weights": dict(yieldStrengthMPa=3, elasticModulusGPa=0, corrosionResistance=0, biocompatibility=0, costTier=1),
}


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("ML_INTERNAL_KEY", KEY)
    app = FastAPI()  # a tiny app with only this router, so the test needs nothing else from main.py
    app.include_router(router)
    return TestClient(app)


def test_missing_key_is_rejected(client):
    assert client.post("/internal/rank", json=BODY).status_code == 401


def test_wrong_key_is_rejected(client):
    response = client.post("/internal/rank", json=BODY, headers={"x-internal-key": "wrong"})
    assert response.status_code == 401


def test_valid_request_returns_ranking(client):
    response = client.post("/internal/rank", json=BODY, headers={"x-internal-key": KEY})
    assert response.status_code == 200
    data = response.json()
    assert data["method"] == "TOPSIS"
    assert [item["materialId"] for item in data["ranking"]] == ["b", "a"]
    assert data["ranking"][0]["rank"] == 1
    assert sum(data["weightsUsed"].values()) == pytest.approx(1.0)


def test_unknown_field_is_rejected(client):
    body = copy.deepcopy(BODY)
    body["candidates"][0]["isDemo"] = True
    response = client.post("/internal/rank", json=body, headers={"x-internal-key": KEY})
    assert response.status_code == 422


def test_duplicate_material_ids_are_rejected(client):
    body = copy.deepcopy(BODY)
    body["candidates"][1]["materialId"] = "a"
    response = client.post("/internal/rank", json=body, headers={"x-internal-key": KEY})
    assert response.status_code == 422


def test_full_dataset_aggregates_real_material_profiles():
    materials = aggregate_dataset()
    assert len(materials) == 12
    assert {material["name"] for material in materials} >= {
        "Ti-6Al-4V",
        "Nitinol (NiTi)",
        "Hydroxyapatite",
    }
