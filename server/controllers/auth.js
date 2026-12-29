import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Activity } from '../models/index.js';
import { env } from '../config/env.js';
const session = (user) => ({ token: jwt.sign({ id: user.id }, env.secret, { expiresIn: '8h' }), user: { name: user.name, email: user.email } });
const log = (owner, description, severity) => Activity.create({ owner, category: 'auth', description, severity });

export async function register(req, res) {
  const user = await User.create({ ...req.data, password: await bcrypt.hash(req.data.password, 12) });
  await log(user.id, 'Account created');
  res.status(201).json(session(user));
}
export async function login(req, res) {
  const user = await User.findOne({ email: req.data.email }).select('+password');
  if (!user || !(await bcrypt.compare(req.data.password, user.password))) {
    if (user) await log(user.id, 'Failed sign-in attempt', 'warning');
    return res.status(401).json({ message: 'Email or password is incorrect' });
  }
  await log(user.id, 'Signed in');
  res.json(session(user));
}
export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ message: 'Account not found' });
  res.json({ name: user.name, email: user.email });
}
export async function updateProfile(req, res) {
  const user = await User.findByIdAndUpdate(req.userId, { name: req.data.name }, { new: true, runValidators: true });
  res.json({ name: user.name, email: user.email });
}
export async function changePassword(req, res) {
  const user = await User.findById(req.userId).select('+password');
  if (!(await bcrypt.compare(req.data.current, user.password))) return res.status(400).json({ message: 'Current password is incorrect' });
  user.password = await bcrypt.hash(req.data.password, 12);
  await user.save();
  await log(user.id, 'Password changed', 'warning');
  res.json({ message: 'Password changed' });
}
