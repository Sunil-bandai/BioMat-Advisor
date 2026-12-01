import { Material } from '../models/Material.js';
import { Product } from '../models/Product.js';
import { Supplier } from '../models/Supplier.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { audit } from '../utils/audit.js';

const MAX_PRODUCTS_PER_SUPPLIER = 200;
const idOf = (value) => String(value?._id ?? value);

// Only products of a verified supplier whose account is active are visible to other users.
// (Two small queries are fine at project scale. At large scale this would be one $lookup.)
async function visibleSupplierIds() {
  const activeUsers = await User.find({ role: 'supplier', status: 'active' }).distinct('_id');
  return Supplier.find({ verified: true, userId: { $in: activeUsers } }).distinct('_id');
}

async function ownSupplier(req, { requireVerified }) {
  const supplier = await Supplier.findOne({ userId: req.user._id });
  if (!supplier) {
    throw new HttpError(403, 'FORBIDDEN', 'Create your company profile first');
  }
  if (requireVerified && !supplier.verified) {
    throw new HttpError(403, 'FORBIDDEN', 'An admin must verify your company before you can list products');
  }
  return supplier;
}

const toOffer = (p) => ({
  id: p.id,
  materialId: idOf(p.materialId),
  grade: p.grade,
  price: p.price,
  unit: p.unit,
  stock: p.stock,
  updatedAt: p.updatedAt,
  supplier: { id: p.supplierId?.id, company: p.supplierId?.company },
});

const toOwn = (p) => ({
  id: p.id,
  materialId: idOf(p.materialId),
  materialName: p.materialId?.name,
  grade: p.grade,
  price: p.price,
  unit: p.unit,
  stock: p.stock,
  updatedAt: p.updatedAt,
});

const duplicateGrade = () =>
  new HttpError(409, 'CONFLICT', 'You already listed this grade for this material. Edit that listing instead.');

// Anyone logged in: offers for one material, cheapest first
export async function listOffers(req, res) {
  const { materialId, page, limit } = req.valid.query;

  const material = await Material.findById(materialId).select('isDemo');
  if (!material || (material.isDemo && req.user.role !== 'admin')) {
    throw new HttpError(404, 'NOT_FOUND', 'Material not found');
  }

  const filter = { materialId, supplierId: { $in: await visibleSupplierIds() } };
  const [docs, total] = await Promise.all([
    Product.find(filter)
      .sort({ price: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('supplierId', 'company'),
    Product.countDocuments(filter),
  ]);

  res.json({ success: true, data: { products: docs.map(toOffer), total, page, limit } });
}

// A supplier's own products (also visible while unverified, so they can manage or delete them)
export async function listMine(req, res) {
  const supplier = await Supplier.findOne({ userId: req.user._id });
  if (!supplier) return res.json({ success: true, data: { products: [] } });

  const docs = await Product.find({ supplierId: supplier._id })
    .sort({ createdAt: -1 })
    .limit(MAX_PRODUCTS_PER_SUPPLIER)
    .populate('materialId', 'name');
  res.json({ success: true, data: { products: docs.map(toOwn) } });
}

export async function createProduct(req, res) {
  const supplier = await ownSupplier(req, { requireVerified: true });
  const { materialId, ...fields } = req.body;

  const material = await Material.findById(materialId).select('isDemo');
  if (!material || material.isDemo) throw new HttpError(404, 'NOT_FOUND', 'Material not found');

  if ((await Product.countDocuments({ supplierId: supplier._id })) >= MAX_PRODUCTS_PER_SUPPLIER) {
    throw new HttpError(400, 'VALIDATION_ERROR', `You can list at most ${MAX_PRODUCTS_PER_SUPPLIER} products`);
  }

  let product;
  try {
    product = await Product.create({ ...fields, materialId, supplierId: supplier._id });
  } catch (err) {
    if (err.code === 11000) throw duplicateGrade();
    throw err;
  }

  await audit(req, 'PRODUCT_CREATE', req.user._id, `product:${product.id}`);
  res.status(201).json({ success: true, data: { product: toOwn(product) } });
}

export async function updateProduct(req, res) {
  const supplier = await ownSupplier(req, { requireVerified: true });
  // Filtering by supplierId means another supplier's product looks exactly like a missing one
  const product = await Product.findOne({ _id: req.valid.params.id, supplierId: supplier._id });
  if (!product) throw new HttpError(404, 'NOT_FOUND', 'Product not found');

  product.set(req.body);
  try {
    await product.save();
  } catch (err) {
    if (err.code === 11000) throw duplicateGrade();
    throw err;
  }

  await audit(req, 'PRODUCT_UPDATE', req.user._id, `product:${product.id}`);
  res.json({ success: true, data: { product: toOwn(product) } });
}

export async function deleteProduct(req, res) {
  const supplier = await ownSupplier(req, { requireVerified: false }); // withdrawing is always allowed
  const result = await Product.deleteOne({ _id: req.valid.params.id, supplierId: supplier._id });
  if (result.deletedCount === 0) throw new HttpError(404, 'NOT_FOUND', 'Product not found');

  await audit(req, 'PRODUCT_DELETE', req.user._id, `product:${req.valid.params.id}`);
  res.json({ success: true, data: { deleted: true } });
}
