// RECONSTRUCTED Milestone 1 file: replace with your own if it differs.
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

await connectDB();
app.listen(env.PORT, () => console.log(`Server listening on port ${env.PORT} (${env.NODE_ENV})`));
