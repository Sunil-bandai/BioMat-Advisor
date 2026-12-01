import { Supplier } from '../models/Supplier.js';
import { HttpError } from '../utils/httpError.js';
import { audit } from '../utils/audit.js';

export async function getMyProfile(req, res) {
  const supplier = await Supplier.findOne({ userId: req.user._id });
  res.json({ success: true, data: { supplier } }); // null until the profile is created
}

export async function saveMyProfile(req, res) {
  const { company } = req.body;

  let supplier = await Supplier.findOne({ userId: req.user._id });
  let verificationReset = false;

  if (!supplier) {
    supplier = new Supplier({ userId: req.user._id, company }); // verified defaults to false
  } else {
    // A new company name must be checked again, so a verified badge cannot be moved to another name
    if (supplier.verified && supplier.company.trim().toLowerCase() !== company.toLowerCase()) {
      supplier.verified = false;
      verificationReset = true;
    }
    supplier.company = company;
  }

  try {
    await supplier.save();
  } catch (err) {
    if (err.code === 11000) {
      throw new HttpError(409, 'CONFLICT', 'A profile already exists for this account');
    }
    throw err;
  }

  await audit(req, 'SUPPLIER_PROFILE_SAVE', req.user._id, `supplier:${supplier.id}`);
  res.json({ success: true, data: { supplier, verificationReset } });
}
