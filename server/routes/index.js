import { Router } from 'express';
import { body, param } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { auth, validate } from '../middleware/index.js';
import * as a from '../controllers/auth.js';
import * as r from '../controllers/resources.js';
import * as i from '../controllers/insights.js';
import { ENVS, PROJECT_STATUS, DEPLOY_STATUS } from '../models/index.js';

const router = Router();
const limit = rateLimit({ windowMs: 15 * 60000, limit: 30 });
const text = (name, max = 80) => body(name).isString().trim().isLength({ min: 1, max });
const optional = (name, max) => body(name).optional().isString().trim().isLength({ max });
const password = (name) => body(name).isString().isLength({ min: 8, max: 72 }).withMessage('use 8 to 72 characters');
const email = body('email').isEmail().toLowerCase();
const id = validate([param('id').isMongoId()]);
const project = validate([
  text('name'), optional('description', 500), optional('language', 40), optional('framework', 40),
  body('repoUrl').optional({ values: 'falsy' }).isURL({ protocols: ['https'], require_protocol: true }).matches(/^https:\/\/github\.com\//).withMessage('use a https://github.com/ URL'),
  body('environment').isIn(ENVS), body('status').isIn(PROJECT_STATUS),
]);
const deployment = validate([
  body('project').isMongoId(), text('version', 30), body('commit').isHexadecimal().isLength({ min: 7, max: 40 }),
  body('environment').isIn(ENVS), body('status').isIn(DEPLOY_STATUS),
  body('duration').isInt({ min: 0, max: 86400 }).toInt(), optional('description', 500),
]);

router.post('/auth/register', limit, validate([text('name'), email, password('password')]), a.register);
router.post('/auth/login', limit, validate([email, body('password').isString().notEmpty()]), a.login);
router.use(auth);
router.get('/auth/me', a.me);
router.put('/auth/me', validate([text('name')]), a.updateProfile);
router.put('/auth/password', limit, validate([body('current').isString().notEmpty(), password('password')]), a.changePassword);
router.route('/projects').get(r.listProjects).post(project, r.createProject);
router.route('/projects/:id').all(id).get(r.getProject).put(project, r.updateProject).delete(r.deleteProject);
router.route('/deployments').get(r.listDeployments).post(deployment, r.createDeployment);
router.get('/deployments/:id', id, r.getDeployment);
router.get('/monitoring/metrics', i.metrics);
router.get(['/monitoring/services', '/monitoring/overview'], i.services);
router.get('/dashboard/stats', i.stats);
router.get('/dashboard/activity', i.recent);
router.get('/activity', r.listActivity);
export default router;
