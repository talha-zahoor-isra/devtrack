import { Schema, model } from 'mongoose';
const opts = { timestamps: true };
const owner = { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true };
const str = (max, extra = {}) => ({ type: String, trim: true, maxlength: max, ...extra });
export const ENVS = ['development', 'staging', 'production'];
export const PROJECT_STATUS = ['Active', 'Inactive', 'Archived'];
export const DEPLOY_STATUS = ['Pending', 'Running', 'Successful', 'Failed', 'Rolled Back'];

export const User = model('User', new Schema({
  name: str(80, { required: true }),
  email: str(120, { required: true, unique: true, lowercase: true }),
  password: { type: String, required: true, select: false },
}, opts));

export const Project = model('Project', new Schema({
  owner,
  name: str(80, { required: true }),
  description: str(500),
  repoUrl: str(200),
  language: str(40),
  framework: str(40),
  environment: { type: String, enum: ENVS, default: 'development' },
  status: { type: String, enum: PROJECT_STATUS, default: 'Active' },
}, opts));

export const Deployment = model('Deployment', new Schema({
  owner,
  project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  version: str(30, { required: true }),
  commit: str(40, { required: true, match: /^[a-f0-9]{7,40}$/i }),
  environment: { type: String, enum: ENVS, required: true },
  status: { type: String, enum: DEPLOY_STATUS, default: 'Pending' },
  deployedAt: { type: Date, default: Date.now },
  duration: { type: Number, min: 0, default: 0 },
  description: str(500),
  source: { type: String, enum: ['manual', 'demo', 'ecs'], default: 'manual' },
}, opts).index({ owner: 1, deployedAt: -1 }));

const num = { type: Number, min: 0, required: true };
export const Metric = model('InfrastructureMetric', new Schema({
  service: str(60, { required: true }),
  at: { type: Date, required: true },
  cpu: num, memory: num, disk: num, netIn: num, netOut: num,
  responseMs: num, requests: num, errorRate: num, uptime: num,
  source: { type: String, enum: ['simulated', 'cloudwatch'], default: 'simulated' },
}, opts).index({ at: -1, service: 1 }));

export const Activity = model('ActivityLog', new Schema({
  owner,
  category: { type: String, enum: ['auth', 'project', 'deployment', 'infrastructure', 'user'], required: true },
  description: str(300, { required: true }),
  severity: { type: String, enum: ['info', 'warning', 'error'], default: 'info' },
}, opts).index({ owner: 1, createdAt: -1 }));
