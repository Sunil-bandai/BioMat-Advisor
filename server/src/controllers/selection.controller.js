import { env } from '../config/env.js';
import { Material, PROPERTY_KEYS } from '../models/Material.js';
import { Selection } from '../models/Selection.js';
import { HttpError } from '../utils/httpError.js';
import { audit } from '../utils/audit.js';

const MAX_CANDIDATES = 200; // same cap as the ML service

async function callMlService(payload) {
  let response;
  try {
    response = await fetch(`${env.ML_SERVICE_URL}/internal/rank`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-internal-key': env.ML_INTERNAL_KEY },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new HttpError(503, 'ML_UNAVAILABLE', 'The ranking service is not reachable. Please try again shortly.');
  }
  if (!response.ok) {
    // Our own bug or a version mismatch: log details for developers, show a generic message to the user
    console.error('ML service replied', response.status, await response.text().catch(() => ''));
    throw new HttpError(502, 'ML_ERROR', 'The ranking service could not process this request.');
  }
  return response.json();
}

export async function createSelection(req, res) {
  const { application, weights, constraints, strengthBasisFilter, includeDemo } = req.body;

  if (includeDemo && req.user.role !== 'admin') {
    throw new HttpError(403, 'FORBIDDEN', 'Only admins can include demo materials');
  }

  // Candidates always come from the database, never from the request
  const filter = { applications: application };
  if (!includeDemo) filter.isDemo = false;
  const materials = await Material.find(filter);

  if (materials.length === 0) {
    throw new HttpError(404, 'NOT_FOUND', 'No materials are available for this application yet');
  }
  if (materials.length > MAX_CANDIDATES) {
    throw new HttpError(400, 'VALIDATION_ERROR', `Too many candidate materials (max ${MAX_CANDIDATES})`);
  }

  const ml = await callMlService({
    candidates: materials.map((m) => ({
      materialId: m.id,
      name: m.name,
      strengthBasis: m.strengthBasis,
      properties: Object.fromEntries(PROPERTY_KEYS.map((key) => [key, m.properties[key]])),
    })),
    weights,
    constraints,
    strengthBasisFilter, // undefined is dropped by JSON.stringify
    includeSensitivity: true,
  });

  const selection = await Selection.create({
    userId: req.user._id,
    requirements: { application, weights, constraints, strengthBasisFilter },
    result: {
      method: ml.method,
      weightsUsed: ml.weightsUsed,
      excluded: ml.excluded,
      ranking: ml.ranking,
      warnings: ml.warnings,
      sensitivity: ml.sensitivity ?? undefined,
    },
    usedDemoData: materials.some((m) => m.isDemo),
  });

  await audit(req, 'SELECTION_CREATE', req.user._id, `selection:${selection.id}`);
  res.status(201).json({ success: true, data: { selection } });
}

export async function listSelections(req, res) {
  const { page, limit } = req.valid.query;
  const filter = { userId: req.user._id };

  const [docs, total] = await Promise.all([
    Selection.find(filter)
      .select('requirements.application result.ranking usedDemoData createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Selection.countDocuments(filter),
  ]);

  const selections = docs.map((s) => ({
    id: s.id,
    createdAt: s.createdAt,
    application: s.requirements.application,
    topChoice: s.result.ranking[0]?.name ?? null,
    ranked: s.result.ranking.length,
    usedDemoData: s.usedDemoData,
  }));

  res.json({ success: true, data: { selections, total, page, limit } });
}

// Always filtered by userId: someone else's selection looks exactly like a missing one
export async function getSelection(req, res) {
  const selection = await Selection.findOne({ _id: req.valid.params.id, userId: req.user._id });
  if (!selection) throw new HttpError(404, 'NOT_FOUND', 'Selection not found');
  res.json({ success: true, data: { selection } });
}

export async function deleteSelection(req, res) {
  const result = await Selection.deleteOne({ _id: req.valid.params.id, userId: req.user._id });
  if (result.deletedCount === 0) throw new HttpError(404, 'NOT_FOUND', 'Selection not found');
  await audit(req, 'SELECTION_DELETE', req.user._id, `selection:${req.valid.params.id}`);
  res.json({ success: true, data: { deleted: true } });
}
