import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import routes from './routes/index.js';
export const app = express();
app.use(helmet(), cors({ origin: env.client }), express.json({ limit: '50kb' }));
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy' });
});
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, req, res, next) => {
  const status = err.code === 11000 ? 409 : ['ValidationError', 'CastError'].includes(err.name) ? 400 : err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 409 ? 'That record already exists' : status === 500 ? 'Server error' : err.message });
});
