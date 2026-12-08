import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-validation';
process.env.CLIENT_URL = 'http://localhost:5173';
const { default: app } = await import('../src/app.js');

let mongo, agentA, agentB, issueId;
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  agentA = request.agent(app);
  agentB = request.agent(app);
  await agentA.post('/api/auth/register').send({ name: 'User A', email: 'a@example.com', password: 'password123' }).expect(201);
  await agentB.post('/api/auth/register').send({ name: 'User B', email: 'b@example.com', password: 'password123' }).expect(201);
  const created = await agentA.post('/api/issues').send({ title: 'Private issue' }).expect(201);
  issueId = created.body.data.issue._id;
});
after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
test('health endpoint responds', async () => {
  await request(app).get('/api/health').expect(200);
});
test('issue endpoints require authentication', async () => {
  await request(app).get('/api/issues').expect(401);
});
test('another user cannot read, update, or delete an issue', async () => {
  await agentB.get(`/api/issues/${issueId}`).expect(404);
  await agentB.patch(`/api/issues/${issueId}`).send({ title: 'Hijack attempt' }).expect(404);
  await agentB.delete(`/api/issues/${issueId}`).expect(404);
});
test('owner can list and filter issues', async () => {
  const result = await agentA.get('/api/issues?search=private&status=open&priority=medium').expect(200);
  assert.equal(result.body.data.issues.length, 1);
});
