import mongoose from 'mongoose';
import { cleanJSON } from '../utils/cleanJSON.js';

const wholeNumber = { validator: Number.isInteger, message: '{PATH} must be a whole number' };

const productSchema = new mongoose.Schema(
  {
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
    materialId: { type: mongoose.Schema.Types.ObjectId, ref: 'Material', required: true },
    grade: { type: String, required: true, trim: true, maxlength: 60 },
    price: { type: Number, required: true, min: 0 }, // in INR
    unit: { type: String, required: true, trim: true, maxlength: 30 }, // what the price is for, e.g. "per kg"
    stock: { type: Number, default: 0, min: 0, validate: wholeNumber },
  },
  { timestamps: true, toJSON: cleanJSON },
);

productSchema.index({ materialId: 1, price: 1 });
productSchema.index({ supplierId: 1 });
// One listing per supplier, material and grade ("G5" and "g5" count as the same grade)
productSchema.index(
  { supplierId: 1, materialId: 1, grade: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } },
);

export const Product = mongoose.model('Product', productSchema);
