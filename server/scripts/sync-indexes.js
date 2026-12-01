import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { AuditLog } from '../src/models/AuditLog.js';
import { Material } from '../src/models/Material.js';
import { Supplier } from '../src/models/Supplier.js';
import { Product } from '../src/models/Product.js';
import { Selection } from '../src/models/Selection.js';

await connectDB();

// syncIndexes makes the database match the schemas exactly (it also drops indexes the schema no longer lists)
for (const Model of [User, AuditLog, Material, Supplier, Product, Selection]) {
  await Model.syncIndexes();
  console.log(`Indexes synced: ${Model.modelName}`);
}

await mongoose.disconnect();
