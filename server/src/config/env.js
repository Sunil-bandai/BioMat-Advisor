import 'dotenv/config';

const required = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_ORIGIN', 'ML_SERVICE_URL', 'ML_INTERNAL_KEY'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

for (const key of ['JWT_SECRET', 'ML_INTERNAL_KEY']) {
  if (process.env[key].length < 32) {
    console.error(`${key} must be at least 32 characters. Generate one with crypto.randomBytes.`);
    process.exit(1);
  }
}

const NODE_ENVS = ['development', 'test', 'production'];
const nodeEnv = process.env.NODE_ENV || 'development';
if (!NODE_ENVS.includes(nodeEnv)) {
  console.error(`NODE_ENV must be one of: ${NODE_ENVS.join(', ')} (got "${nodeEnv}")`);
  process.exit(1);
}

export const env = Object.freeze({
  NODE_ENV: nodeEnv,
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN,
  ML_SERVICE_URL: process.env.ML_SERVICE_URL,
  ML_INTERNAL_KEY: process.env.ML_INTERNAL_KEY,
});
