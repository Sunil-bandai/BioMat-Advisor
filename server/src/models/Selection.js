import mongoose from 'mongoose';
import { cleanJSON } from '../utils/cleanJSON.js';
import { APPLICATIONS, PROPERTY_KEYS, STRENGTH_BASES } from './Material.js';

const objectId = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref });

const makeWeights = (max) =>
  new mongoose.Schema(
    Object.fromEntries(
      PROPERTY_KEYS.map((key) => [key, { type: Number, required: true, min: 0, ...(max ? { max } : {}) }]),
    ),
    { _id: false },
  );

const requirementsSchema = new mongoose.Schema(
  {
    application: { type: String, enum: APPLICATIONS, required: true },
    weights: { type: makeWeights(), required: true }, // as typed by the user
    constraints: { minYieldStrengthMPa: { type: Number, min: 0 } },
    strengthBasisFilter: { type: String, enum: STRENGTH_BASES },
  },
  { _id: false },
);

const sensitivitySchema = new mongoose.Schema(
  {
    scenarios: { type: Number, required: true, min: 0 },
    topStableIn: { type: Number, required: true, min: 0 },
    topStable: { type: Boolean, required: true },
    note: { type: String, maxlength: 500 },
    ranges: [
      new mongoose.Schema(
        {
          materialId: objectId('Material'),
          name: String,
          baseRank: Number,
          bestRank: Number,
          worstRank: Number,
        },
        { _id: false },
      ),
    ],
  },
  { _id: false },
);

const resultSchema = new mongoose.Schema(
  {
    method: { type: String, default: 'TOPSIS' },
    weightsUsed: { type: makeWeights(1), required: true }, // normalized to sum to 1
    excluded: [
      new mongoose.Schema(
        { materialId: objectId('Material'), name: String, reason: { type: String, maxlength: 300 } },
        { _id: false },
      ),
    ],
    ranking: [
      new mongoose.Schema(
        {
          rank: { type: Number, required: true, min: 1 },
          materialId: objectId('Material'),
          name: { type: String, required: true },
          closeness: { type: Number, required: true, min: 0, max: 1 },
          explanation: { type: String, maxlength: 1000 },
        },
        { _id: false },
      ),
    ],
    warnings: [{ type: String, maxlength: 500 }],
    sensitivity: { type: sensitivitySchema },
  },
  { _id: false },
);

// A snapshot: names and scores are copied in, so later edits to a material never rewrite history.
const selectionSchema = new mongoose.Schema(
  {
    userId: { ...objectId('User'), required: true },
    requirements: { type: requirementsSchema, required: true },
    result: { type: resultSchema, required: true },
    usedDemoData: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: cleanJSON },
);

selectionSchema.index({ userId: 1, createdAt: -1 });

export const Selection = mongoose.model('Selection', selectionSchema);
