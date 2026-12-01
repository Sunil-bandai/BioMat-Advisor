# RECONSTRUCTED Milestone 1 file (app + /internal/ping): replace with your own if it differs.
from dotenv import load_dotenv

load_dotenv()

from fastapi import Depends, FastAPI

from app.routes.rank import router as rank_router
from app.routes.dataset import router as dataset_router
from app.security import require_internal_key

app = FastAPI(title="BioMat Advisor ML service", docs_url=None, redoc_url=None)


@app.get("/internal/ping", dependencies=[Depends(require_internal_key)])
def ping() -> dict:
    return {"status": "ok"}


app.include_router(rank_router)
app.include_router(dataset_router)
