import { Material } from '../models/Material.js';
import { Product } from '../models/Product.js';
import { HttpError } from '../utils/httpError.js';
import { audit } from '../utils/audit.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findOr404(id, user) {
  const material = await Material.findById(id);
  // Non-admins get the same 404 for demo materials as for missing ones
  if (!material || (material.isDemo && user.role !== 'admin')) {
    throw new HttpError(404, 'NOT_FOUND', 'Material not found');
  }
  return material;
}

function refuseDemoEdit(material) {
  if (material.isDemo) {
    throw new HttpError(409, 'CONFLICT', 'Demo materials are managed by the seed scripts, not the API');
  }
}

export async function listMaterials(req, res) {
  const { category, application, q, includeDemo, page, limit } = req.valid.query;
  const isAdmin = req.user.role === 'admin';

  const filter = {};
  // Admins see demo materials unless they ask not to. Everyone else never sees them.
  if (!(isAdmin && includeDemo !== 'false')) filter.isDemo = false;
  if (category) filter.category = category;
  if (application) filter.applications = application;
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };

  const [materials, total] = await Promise.all([
    Material.find(filter)
      .collation({ locale: 'en', strength: 2 })
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Material.countDocuments(filter),
  ]);

  res.json({ success: true, data: { materials, total, page, limit } });
}

export async function getMaterial(req, res) {
  const material = await findOr404(req.valid.params.id, req.user);
  res.json({ success: true, data: { material } });
}

export async function createMaterial(req, res) {
  const material = new Material({ ...req.body, isDemo: false });
  try {
    await material.save(); // runs the Milestone 3 provenance and url/doi checks
  } catch (err) {
    if (err.code === 11000) {
      throw new HttpError(409, 'CONFLICT', 'A material with this name already exists');
    }
    throw err;
  }
  await audit(req, 'MATERIAL_CREATE', req.user._id, `material:${material.id}`);
  res.status(201).json({ success: true, data: { material } });
}

export async function updateMaterial(req, res) {
  const material = await findOr404(req.valid.params.id, req.user);
  refuseDemoEdit(material);

  material.set(req.body);
  try {
    await material.save();
  } catch (err) {
    if (err.code === 11000) {
      throw new HttpError(409, 'CONFLICT', 'A material with this name already exists');
    }
    throw err;
  }
  await audit(req, 'MATERIAL_UPDATE', req.user._id, `material:${material.id}`);
  res.json({ success: true, data: { material } });
}

export async function deleteMaterial(req, res) {
  const material = await findOr404(req.valid.params.id, req.user);
  refuseDemoEdit(material);

  if (await Product.exists({ materialId: material._id })) {
    throw new HttpError(409, 'CONFLICT', 'Suppliers have products listed for this material. Remove those first.');
  }
  await material.deleteOne();
  await audit(req, 'MATERIAL_DELETE', req.user._id, `material:${material.id}`);
  res.json({ success: true, data: { deleted: true } });
}

export async function compareMaterials(req, res) {
  const { ids } = req.valid.query;

  const filter = { _id: { $in: ids } };
  if (req.user.role !== 'admin') filter.isDemo = false; // same 404 as a missing material

  const found = await Material.find(filter);
  if (found.length !== ids.length) {
    throw new HttpError(404, 'NOT_FOUND', 'One or more materials were not found');
  }

  // Keep the order the user asked for
  const byId = new Map(found.map((m) => [m.id, m]));
  const materials = ids.map((id) => byId.get(id));

  const warnings = [];
  const bases = [...new Set(materials.map((m) => m.strengthBasis))].sort();
  if (bases.length > 1) {
    warnings.push(
      `Strength values here come from different tests (${bases.join(', ')}), so they are not directly comparable.`,
    );
  }

  res.json({
    success: true,
    data: { materials, warnings, usedDemoData: materials.some((m) => m.isDemo) },
  });
}
