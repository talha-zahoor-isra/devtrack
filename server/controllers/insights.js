import { Project, Deployment, Metric, Activity } from '../models/index.js';
const HOURS = { '6h': 6, '24h': 24, '7d': 168 };
const avg = (field) => ({ $avg: `$${field}` });
const fields = ['cpu', 'memory', 'disk', 'netIn', 'netOut', 'responseMs', 'errorRate', 'uptime'];

export async function metrics(req, res) {
  const since = new Date(Date.now() - (HOURS[req.query.range] || 24) * 36e5);
  const rows = await Metric.aggregate([
    { $match: { at: { $gte: since } } },
    { $group: { _id: '$at', ...Object.fromEntries(fields.map((f) => [f, avg(f)])), requests: { $sum: '$requests' } } },
    { $sort: { _id: 1 } },
  ]);
  res.json({ simulated: true, points: rows.map(({ _id, ...r }) => ({ at: _id, ...r, throughput: r.netIn + r.netOut })) });
}
const latestServices = () => Metric.aggregate([{ $sort: { at: -1 } }, { $group: { _id: '$service', m: { $first: '$$ROOT' } } }, { $sort: { _id: 1 } }]);
const health = (m) => (m.uptime < 95 ? 'Down' : m.cpu > 80 || m.errorRate > 3 ? 'Degraded' : 'Healthy');
export async function services(req, res) {
  res.json((await latestServices()).map(({ m }) => ({ ...m, status: health(m) })));
}
export async function stats(req, res) {
  const mine = { owner: req.userId };
  const [total, active, successful, failed, latest, up, days] = await Promise.all([
    Project.countDocuments(mine),
    Project.countDocuments({ ...mine, status: 'Active' }),
    Deployment.countDocuments({ ...mine, status: 'Successful' }),
    Deployment.countDocuments({ ...mine, status: 'Failed' }),
    latestServices(),
    Metric.aggregate([{ $group: { _id: null, v: avg('uptime') } }]),
    Deployment.find({ ...mine, deployedAt: { $gte: new Date(Date.now() - 14 * 864e5) } }).select('deployedAt status'),
  ]);
  const byDay = {};
  for (let i = 13; i >= 0; i--) {
    const day = new Date(Date.now() - i * 864e5).toISOString().slice(5, 10);
    byDay[day] = { day, Successful: 0, Failed: 0, Other: 0 };
  }
  for (const d of days) {
    const row = byDay[d.deployedAt.toISOString().slice(5, 10)];
    if (row) row[['Successful', 'Failed'].includes(d.status) ? d.status : 'Other']++;
  }
  res.json({ total, active, successful, failed, services: latest.filter(({ m }) => health(m) !== 'Down').length, uptime: up[0]?.v ?? null, chart: Object.values(byDay) });
}
export async function recent(req, res) {
  const [deployments, events] = await Promise.all([
    Deployment.find({ owner: req.userId }).sort('-deployedAt').limit(6).populate('project', 'name'),
    Activity.find({ owner: req.userId }).sort('-createdAt').limit(6),
  ]);
  res.json({ deployments, events });
}
