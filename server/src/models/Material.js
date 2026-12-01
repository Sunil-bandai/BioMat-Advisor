import mongoose from 'mongoose';

export const PROPERTY_KEYS = Object.freeze([
  'yieldStrengthMPa',
  'elasticModulusGPa',
  'corrosionResistance',
  'biocompatibility',
  'costTier',
]);
export const CATEGORIES = Object.freeze(['metal alloy', 'polymer', 'ceramic', 'composite']);
export const APPLICATIONS = Object.freeze(['orthopedic', 'dental']);
export const STRENGTH_BASES = Object.freeze(['yield', 'flexural', 'compressive', 'ultimate-tensile']);

const wholeNumber = { validator: Number.isInteger, message: '{PATH} must be a whole number' };

// Note: yieldStrengthMPa holds "strength in MPa". The test type is recorded in strengthBasis.
const propertiesSchema = new mongoose.Schema(
  {
    yieldStrengthMPa: { type: Number, required: true, min: 1, max: 5000 },
    elasticModulusGPa: { type: Number, required: true, min: 0.01, max: 1000 },
    corrosionResistance: { type: Number, required: true, min: 1, max: 10, validate: wholeNumber },
    biocompatibility: { type: Number, required: true, min: 1, max: 10, validate: wholeNumber },
    costTier: { type: Number, required: true, min: 1, max: 5, validate: wholeNumber },
  },
  { _id: false },
);

// Where each number came from: which source (by position) and a short note (condition, table, page)
const provenanceEntry = new mongoose.Schema(
  {
    sourceIndex: { type: Number, required: true, min: 0, validate: wholeNumber },
    note: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { _id: false },
);

const provenanceSchema = new mongoose.Schema(
  Object.fromEntries(PROPERTY_KEYS.map((key) => [key, { type: provenanceEntry, required: true }])),
  { _id: false },
);

const sourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    url: { type: String, trim: true, maxlength: 500, match: [/^https?:\/\/\S+$/, 'url must start with http:// or https://'] },
    doi: { type: String, trim: true, maxlength: 200, match: [/^10\.\d{4,9}\/\S+$/, 'doi must look like 10.1234/abcd'] },
    note: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { _id: false },
);

const materialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    category: { type: String, enum: CATEGORIES, required: true },
    applications: {
      type: [{ type: String, enum: APPLICATIONS }],
      validate: [(list) => list.length >= 1, 'At least one application is required'],
    },
    strengthBasis: { type: String, enum: STRENGTH_BASES, required: true },
    properties: { type: propertiesSchema, required: true },
    provenance: { type: provenanceSchema, required: true },
    sources: {
      type: [sourceSchema],
      validate: [(list) => list.length >= 1, 'At least one source is required'],
    },
    // true only for synthetic test data. Real data must never carry this flag.
    isDemo: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  },
);

// Cross-field rules a plain schema cannot express. These run with doc.validate() (not validateSync).
materialSchema.pre('validate', function checkProvenance(next) {
  const sourceCount = this.sources ? this.sources.length : 0;

  for (const key of PROPERTY_KEYS) {
    const index = this.provenance?.[key]?.sourceIndex;
    if (Number.isInteger(index) && index >= sourceCount) {
      this.invalidate(
        `provenance.${key}.sourceIndex`,
        `sourceIndex ${index} matches no source (there are ${sourceCount})`,
      );
    }
  }

  if (!this.isDemo) {
    (this.sources || []).forEach((source, i) => {
      if (!source.url && !source.doi) {
        this.invalidate(`sources.${i}`, 'every real source needs a url or a doi');
      }
    });
  }
  next();
});

// "Ti-6Al-4V" and "ti-6al-4v" are the same material
materialSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
materialSchema.index({ category: 1, applications: 1 });

export const Material = mongoose.model('Material', materialSchema);
