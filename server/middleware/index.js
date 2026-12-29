import jwt from 'jsonwebtoken';
import { validationResult, matchedData } from 'express-validator';
import { env } from '../config/env.js';
export function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    req.userId = jwt.verify(token, env.secret, { algorithms: ['HS256'] }).id;
    next();
  } catch {
    res.status(401).json({ message: 'Please sign in' });
  }
}
export const validate = (rules) => [...rules, (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) return res.status(400).json({ message: result.array().map((e) => `${e.path}: ${e.msg}`).join(', ') });
  req.data = matchedData(req, { locations: ['body'] });
  next();
}];
