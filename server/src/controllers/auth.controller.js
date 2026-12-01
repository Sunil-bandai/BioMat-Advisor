import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { audit } from '../utils/audit.js';

const BCRYPT_COST = 12; // each +1 doubles the work an attacker must do per guess

// Compared against when the email does not exist, so response time looks the same either way
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_COST);

const signToken = (user) =>
  jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user._id.toString(),
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: 'HS256',
  });

export async function register(req, res) {
  const { name, email, password, role } = req.body;
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  let user;
  try {
    user = await User.create({ name, email, passwordHash, role });
  } catch (err) {
    if (err.code === 11000) {
      throw new HttpError(409, 'CONFLICT', 'An account with this email already exists');
    }
    throw err;
  }

  await audit(req, 'REGISTER', user._id);
  res.status(201).json({ success: true, data: { user: user.toSafeJSON() } });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

  if (!user || !matches) {
    await audit(req, 'LOGIN_FAILED', user ? user._id : null);
    // One generic message for both cases, so attackers cannot learn which emails exist
    throw new HttpError(401, 'UNAUTHENTICATED', 'Invalid email or password');
  }

  if (user.status !== 'active') {
    await audit(req, 'LOGIN_BLOCKED', user._id);
    throw new HttpError(403, 'FORBIDDEN', 'This account is blocked. Contact the admin.');
  }

  await audit(req, 'LOGIN_OK', user._id);
  res.json({ success: true, data: { token: signToken(user), user: user.toSafeJSON() } });
}

export function me(req, res) {
  res.json({ success: true, data: { user: req.user.toSafeJSON() } });
}
