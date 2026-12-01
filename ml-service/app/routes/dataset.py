from fastapi import APIRouter, Depends

from app.dataset import DATASET_PATH, aggregate_dataset, load_rows
from app.security import require_internal_key

router = APIRouter(dependencies=[Depends(require_internal_key)])


@router.get("/internal/dataset")
def dataset_status() -> dict:
    rows = load_rows()
    materials = aggregate_dataset()
    return {
        "dataset": DATASET_PATH.name,
        "observationCount": len(rows),
        "materialCount": len(materials),
        "materials": materials,
    }
