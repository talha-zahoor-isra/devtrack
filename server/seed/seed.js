// DEMO DATA ONLY. Replaces the demo account's records and all simulated metrics.
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User, Project, Deployment, Metric, Activity, DEPLOY_STATUS } from '../models/index.js';
const password = process.env.DEMO_PASSWORD;
if (!password || password.length < 8) throw new Error('Set DEMO_PASSWORD (8+ characters) in server/.env');
await mongoose.connect(env.mongo);
const user = await User.findOneAndUpdate({ email: 'demo@devtrack.local' }, { name: 'Demo User', password: await bcrypt.hash(password, 12) }, { upsert: true, new: true });
const owner = user._id;
await Promise.all([Project, Deployment, Activity].map((M) => M.deleteMany({ owner })));
await Metric.deleteMany({ source: 'simulated' });
const projects = await Project.insertMany([
  ['Payments API', 'JavaScript', 'Express', 'production', 'Active'],
  ['Customer Portal', 'JavaScript', 'React', 'staging', 'Active'],
  ['Report Worker', 'Python', 'Celery', 'production', 'Inactive'],
  ['Legacy CMS', 'PHP', 'Laravel', 'development', 'Archived'],
].map(([name, language, framework, environment, status]) => ({ owner, name, language, framework, environment, status, description: '[Demo] Sample project' })));
const deployments = Array.from({ length: 28 }, (_, i) => ({
  owner, project: projects[i % 3]._id, version: `v1.${28 - i}.0`,
  commit: (0xabc1234 + i * 7919).toString(16), environment: projects[i % 3].environment,
  status: i % 6 === 2 ? DEPLOY_STATUS[(i % 4) + (i % 4 === 2 ? 1 : 0)] : 'Successful',
  deployedAt: new Date(Date.now() - i * 11 * 36e5), duration: 70 + ((i * 37) % 200), description: '[Demo] Release', source: 'demo',
}));
await Deployment.insertMany(deployments);
const wave = (base, swing, i) => +(base + swing * Math.sin(i / 5) + Math.random() * swing).toFixed(2);
const now = Math.floor(Date.now() / 36e5) * 36e5;
await Metric.insertMany(['api', 'web', 'worker', 'database'].flatMap((service, s) => Array.from({ length: 168 }, (_, i) => ({
  service, at: new Date(now - (167 - i) * 36e5), cpu: wave(30 + s * 8, 12, i), memory: wave(45 + s * 6, 6, i), disk: wave(40 + s * 5, 2, i),
  netIn: wave(20, 8, i), netOut: wave(15, 6, i), responseMs: wave(110, 30, i), requests: Math.round(wave(900, 300, i)), errorRate: wave(1, 0.4, i), uptime: wave(99.4, 0.2, i),
}))));
await Activity.insertMany([['project', '[Demo] Projects imported', 'info'], ['deployment', '[Demo] Deployment failed health check', 'error'], ['infrastructure', '[Demo] Worker CPU above threshold', 'warning'], ['infrastructure', '[Demo] Worker recovered', 'info']].map(([category, description, severity]) => ({ owner, category, description, severity })));
console.log('Seeded. Sign in as demo@devtrack.local with your DEMO_PASSWORD.');
await mongoose.disconnect();
