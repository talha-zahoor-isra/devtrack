import test from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { app } from '../app.js';
import { Deployment } from '../models/index.js';
test('protected routes reject anonymous and forged tokens', async () => {
  for (const url of ['/api/projects', '/api/dashboard/stats', '/api/activity']) {
    assert.equal((await request(app).get(url)).status, 401);
    assert.equal((await request(app).get(url).set('Authorization', 'Bearer fake')).status, 401);
  }
});
test('registration validates input', async () => {
  const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: '1' });
  assert.equal(res.status, 400);
});
test('deployment schema rejects a bad commit and status', () => {
  const { errors } = new Deployment({ commit: 'zzz', status: 'Nope' }).validateSync();
  assert.ok(errors.commit && errors.status);
});
