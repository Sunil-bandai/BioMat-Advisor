import mongoose from 'mongoose';
import { cleanJSON } from '../utils/cleanJSON.js';

const supplierSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    company: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    // Suppliers cannot list products until an admin verifies them (Milestone 8)
    verified: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: cleanJSON },
);

export const Supplier = mongoose.model('Supplier', supplierSchema);
