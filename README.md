# BioMat Advisor

Decision-support web application that ranks biomaterials (orthopedic and dental) with TOPSIS, using
only values that carry a citation. MERN stack (MongoDB, Express 5, React 18, Node) plus a Python (FastAPI) ranking service.

Academic prototype (MCA semester 3 minor project). Not a clinical tool. No patient data is collected.

## Folders
- `server/`      Express API, Mongoose models, seed scripts, integration tests
- `client/`      React 18 + Vite + Tailwind 3 + TanStack Query 5 + Zustand
- `ml-service/`  FastAPI service: TOPSIS ranking and weight sensitivity (`/internal/rank`)
- `docs/`        API contract, ranking method, curation protocol, scoring rubric, supplier verification, security checklist

## Files reconstructed
Your Milestone 1 skeleton was not available when this archive was assembled. These small files were
reconstructed and may differ from yours: `server/package.json`, `server/src/server.js`, `server/src/config/db.js`,
`client/package.json`, `client/vite.config.js`, `client/index.html`, `client/src/main.jsx`, `client/src/index.css`,
`client/tailwind.config.js`, `client/postcss.config.js`, `ml-service/app/main.py`, `ml-service/requirements*.txt`.
Compare them with your own before replacing anything.

## Run locally
1. `cd server && npm install`, copy `.env.example` to `.env` and fill it (MONGO_URI, 32+ character secrets, admin password).
2. `npm run seed-admin`, `npm run sync-indexes`, optionally `npm run seed-demo`.
3. ML service: `cd ml-service && pip install -r requirements.txt`, set `ML_INTERNAL_KEY` to the same value as the server,
   then `uvicorn app.main:app --port 8000`.
4. Server: `npm run dev`. Client: `cd client && npm install && npm run dev` (http://localhost:5173).

## Tests
- ML service: `cd ml-service && python -m pytest` (22 tests)
- Server model tests (no database): `npm run test-models` (10 tests)
- Integration suites need a running server, ML service and a DEV database: start the server with `NODE_ENV=test`, then
  `npm run test-all` (9 + 18 + 16 + 14 + 21 + 11 tests plus the 10 model tests).

## Verification status of this archive
Run in the assembling environment: ML service 22/22, model tests 10/10, client production build, and a 13-check
no-database smoke test of the Express app (headers, 404, malformed JSON, 413, injection, role escalation, forged token, CORS).
NOT run there (no MongoDB available): the six integration suites. Run them on your machine and fix anything they report.

## Data
`server/data/materials.json` contains the production profiles imported from
`new/BioMat_Full_Dataset.csv`. Run `npm run import-new-dataset && npm run validate-materials`
from `server/` after updating that CSV. Each material profile retains cited sources and provenance,
and repeated observations are aggregated with medians.

`materials.demo.json` is synthetic test data and must never be presented as real.

The CSVs in `docs/` are research intake files, not production seed data. The materials batch contains
140 property observations for 49 material names, but does not provide complete, consistently sourced
profiles for the five ranking criteria. In particular, the required cited cost tiers are absent, and
some entries are explicitly unverified or need review. Do not import them into `materials.json` until
each material meets the curation protocol and scoring rubric.

Despite its folder name, `ml-service/` does not train a learned model: it ranks the supplied materials
with deterministic TOPSIS and computes weight sensitivity. The cataloged ML datasets are not a
ready-to-train, labeled dataset for this ranking task, so no model was trained from these CSVs.
