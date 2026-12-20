import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Ticket } from '../src/models/Ticket.js';
import { updateTicket } from '../src/utils/updateTicket.js';

// The tests delete all tickets, so they use their own separate database.
const TEST_DB = 'fest-helpline-test';
const MONGO_URL = process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017';
const PASSCODE = 'test-passcode';

const api = request(createApp(PASSCODE));

const validTicket = {
  name: 'Ananya',
  email: 'ananya@example.com',
  event: 'Hackathon',
  category: 'payment',
  description: 'Paid, but still shows pending.',
};

before(async () => {
  await mongoose.connect(MONGO_URL, { dbName: TEST_DB, serverSelectionTimeoutMS: 5000 });
});

beforeEach(async () => {
  await Ticket.deleteMany({});
});

after(async () => {
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

// Sends a request as an organiser.
function desk(method, path) {
  return api[method](`/api/desk${path}`).set('x-organiser-passcode', PASSCODE);
}

async function createTicket(changes = {}) {
  const response = await api.post('/api/tickets').send({ ...validTicket, ...changes }).expect(201);
  return response.body;
}

function setStatus(id, body) {
  return desk('patch', `/tickets/${id}/status`).send(body);
}

test('creates a ticket with a code and stores it', async () => {
  const ticket = await createTicket();
  assert.match(ticket.code, /^FH-[A-Z0-9]{8}$/);
  assert.equal(ticket.status, 'open');
  assert.equal(await Ticket.countDocuments({ code: ticket.code }), 1);
});

test('reports every invalid field and stores nothing', async () => {
  const response = await api.post('/api/tickets')
    .send({ email: 'nope', event: 'Chess', category: 'payment', description: 'short' })
    .expect(400);
  const invalidFields = Object.keys(response.body.fields).sort();
  assert.deepEqual(invalidFields, ['description', 'email', 'event', 'name']);
  assert.equal(await Ticket.countDocuments(), 0);
});

test('a very long invalid email is rejected quickly', async () => {
  const start = Date.now();
  const email = `a@${'.'.repeat(90000)}@`;
  await api.post('/api/tickets').send({ ...validTicket, email }).expect(400);
  assert.ok(Date.now() - start < 1000);
});

test('a participant cannot set the status or assignee', async () => {
  const ticket = await createTicket({ status: 'resolved', assignee: 'Me' });
  assert.equal(ticket.status, 'open');
  assert.equal(ticket.assignee, '');
});

test('tracking needs the code and the matching email', async () => {
  const { code, email } = await createTicket();
  await api.post('/api/tickets/track').send({ code, email }).expect(200);
  await api.post('/api/tickets/track').send({ code: code.toLowerCase(), email }).expect(200);
  await api.post('/api/tickets/track').send({ code, email: 'other@example.com' }).expect(404);
  await api.post('/api/tickets/track').send({ code }).expect(400);
  await api.post('/api/tickets/track').send({ code, email: { $ne: '' } }).expect(400);
});

test('the desk needs the passcode', async () => {
  await api.get('/api/desk/tickets').expect(401);
  await api.get('/api/desk/tickets').set('x-organiser-passcode', 'wrong').expect(401);
  await desk('get', '/tickets').expect(200);
});

test('a ticket cannot be resolved without an answer', async () => {
  const { _id } = await createTicket();
  await setStatus(_id, { status: 'resolved' }).expect(400);
  const response = await setStatus(_id, { status: 'resolved', note: 'Pass issued' }).expect(200);
  assert.equal(response.body.timeline.at(-1).message, 'Resolved: Pass issued');
});

test('rejects status changes that are not allowed', async () => {
  const { _id } = await createTicket();
  await setStatus(_id, { status: 'open' }).expect(409);
  await setStatus(_id, { status: 'closed' }).expect(400);
});

test('when two organisers resolve at once, only one succeeds', async () => {
  const { _id } = await createTicket();
  const change = { status: 'resolved', note: 'Fixed' };
  const responses = await Promise.all([setStatus(_id, change), setStatus(_id, change)]);
  assert.deepEqual(responses.map((response) => response.status).sort(), [200, 409]);
});

test('a reply is kept when the status changes at the same moment', async () => {
  const { _id } = await createTicket();
  const oldCopy = await Ticket.findById(_id);
  const reply = { status: 'open', author: 'participant', message: 'More details' };

  await setStatus(_id, { status: 'in-progress' }).expect(200);
  const updated = await updateTicket(oldCopy, reply);
  assert.equal(updated.status, 'in-progress');
  assert.equal(updated.timeline.at(-1).message, 'More details');

  // A reply must not disappear into a ticket that was just resolved.
  await setStatus(_id, { status: 'resolved', note: 'Done' }).expect(200);
  await assert.rejects(updateTicket(oldCopy, reply), { status: 409 });
});

test('both sides can send messages', async () => {
  const { _id, code, email } = await createTicket();
  await desk('post', `/tickets/${_id}/replies`).send({ message: 'Which bank?' }).expect(201);
  const response = await api.post('/api/tickets/reply').send({ code, email, message: 'SBI' }).expect(201);
  assert.equal(response.body.timeline.length, 3);
  await api.post('/api/tickets/reply').send({ code, email, message: ' ' }).expect(400);
});

test('a participant message over 1000 characters is rejected and not stored', async () => {
  const { _id, code, email, timeline } = await createTicket();
  await api.post('/api/tickets/reply').send({ code, email, message: 'a'.repeat(1001) }).expect(400);
  const stored = await Ticket.findById(_id);
  assert.equal(stored.timeline.length, timeline.length);
});

test('a participant reply opens a resolved ticket again', async () => {
  const { _id, code, email } = await createTicket();
  await setStatus(_id, { status: 'resolved', note: 'Done' }).expect(200);
  const response = await api.post('/api/tickets/reply')
    .send({ code, email, message: 'Still not showing' })
    .expect(201);
  assert.equal(response.body.status, 'open');
});

test('filters and searches tickets', async () => {
  await createTicket({ category: 'pass', paymentReference: 'PAY(42)' });
  await createTicket();
  const passes = await desk('get', '/tickets?category=pass').expect(200);
  assert.equal(passes.body.length, 1);
  const found = await desk('get', '/tickets').query({ search: 'pay(42)' }).expect(200);
  assert.equal(found.body.length, 1);
  await desk('get', '/tickets?status=nope').expect(400);
});

test('counts tickets and groups only the unresolved ones', async () => {
  const first = await createTicket({ email: 'a@example.com' });
  await createTicket({ email: 'b@example.com' });
  await createTicket({ email: 'c@example.com' });
  await setStatus(first._id, { status: 'resolved', note: 'Fixed' }).expect(200);

  const stats = await desk('get', '/stats').expect(200);
  assert.deepEqual(stats.body, { open: 2, inProgress: 0, resolved: 1 });
  const clusters = await desk('get', '/clusters').expect(200);
  assert.equal(clusters.body[0].people, 2);
});

test('assigns and deletes a ticket', async () => {
  const { _id } = await createTicket();
  const response = await desk('patch', `/tickets/${_id}`).send({ assignee: 'Divya' }).expect(200);
  assert.equal(response.body.assignee, 'Divya');
  await desk('delete', `/tickets/${_id}`).expect(204);
  await desk('get', `/tickets/${_id}`).expect(404);
});

test('returns clear errors for a bad id, bad JSON and an unknown route', async () => {
  await desk('get', '/tickets/not-an-id').expect(400);
  await api.get('/api/unknown').expect(404);
  await api.post('/api/tickets').set('Content-Type', 'application/json').send('{bad').expect(400);
});
