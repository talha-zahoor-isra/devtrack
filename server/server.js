import mongoose from 'mongoose';
import { app } from './app.js';
import { env } from './config/env.js';
if (!env.mongo || !env.secret || env.secret.length < 16) throw new Error('Set MONGO_URI and a JWT_SECRET (16+ characters) in server/.env');
await mongoose.connect(env.mongo);
app.listen(env.port, () => console.log(`API on http://localhost:${env.port}`));
