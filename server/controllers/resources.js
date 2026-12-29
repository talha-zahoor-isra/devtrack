import { Project, Deployment, Activity } from '../models/index.js';
const escape = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const missing = (res) => res.status(404).json({ message: 'Record not found' });
const log = (owner, category, description, severity) => Activity.create({ owner, category, description, severity });

async function paginate(Model, req, field, filters, sort, populate = '') {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const query = { owner: req.userId };
  if (req.query.q) query[field] = new RegExp(escape(req.query.q), 'i');
  for (const key of filters) if (req.query[key]) query[key] = String(req.query[key]);
  const [items, total] = await Promise.all([
    Model.find(query).sort(sort).skip((page - 1) * 10).limit(10).populate(populate),
    Model.countDocuments(query),
  ]);
  return { items, page, pages: Math.max(1, Math.ceil(total / 10)), total };
}
const own = (req) => ({ _id: req.params.id, owner: req.userId });

export const listProjects = async (req, res) => res.json(await paginate(Project, req, 'name', ['status', 'environment'], '-updatedAt'));
export async function getProject(req, res) {
  const item = await Project.findOne(own(req));
  item ? res.json(item) : missing(res);
}
export async function createProject(req, res) {
  const item = await Project.create({ ...req.data, owner: req.userId });
  await log(req.userId, 'project', `Created project ${item.name}`);
  res.status(201).json(item);
}
export async function updateProject(req, res) {
  const item = await Project.findOneAndUpdate(own(req), req.data, { new: true, runValidators: true });
  if (!item) return missing(res);
  await log(req.userId, 'project', `Updated project ${item.name}`);
  res.json(item);
}
export async function deleteProject(req, res) {
  const item = await Project.findOneAndDelete(own(req));
  if (!item) return missing(res);
  await Deployment.deleteMany({ project: item._id, owner: req.userId });
  await log(req.userId, 'project', `Deleted project ${item.name} and its deployments`, 'warning');
  res.status(204).end();
}
export const listDeployments = async (req, res) => res.json(await paginate(Deployment, req, 'version', ['status', 'environment', 'project'], '-deployedAt', 'project'));
export async function getDeployment(req, res) {
  const item = await Deployment.findOne(own(req)).populate('project');
  item ? res.json(item) : missing(res);
}
export async function createDeployment(req, res) {
  const project = await Project.findOne({ _id: req.data.project, owner: req.userId });
  if (!project) return missing(res);
  const item = await Deployment.create({ ...req.data, owner: req.userId });
  await log(req.userId, 'deployment', `${project.name} ${item.version}: ${item.status}`, item.status === 'Failed' ? 'error' : 'info');
  res.status(201).json(item);
}
export const listActivity = async (req, res) => res.json(await paginate(Activity, req, 'description', ['category', 'severity'], '-createdAt', 'owner'));
