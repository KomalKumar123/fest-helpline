import { CATEGORIES, STATUSES } from '../config/options.js';
import { Ticket } from '../models/Ticket.js';
import { clusterTickets } from '../utils/clusterTickets.js';
import { HttpError } from '../utils/HttpError.js';
import { readText } from '../utils/readText.js';
import { canTransition } from '../utils/statusFlow.js';
import { updateTicket } from '../utils/updateTicket.js';

const MAX_RESULTS = 100;
const MAX_TICKETS_TO_CLUSTER = 500;

async function findTicket(id) {
  const ticket = await Ticket.findById(id);
  if (!ticket) throw new HttpError(404, 'Ticket not found');
  return ticket;
}

// Characters such as ( and * have a special meaning in a regular expression.
// This makes the search treat them as normal text.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listTickets(req, res) {
  const { status, category, search } = req.query;
  const filter = {};

  if (status) {
    if (!STATUSES.includes(status)) throw new HttpError(400, 'Unknown status');
    filter.status = status;
  }
  if (category) {
    if (!CATEGORIES.includes(category)) throw new HttpError(400, 'Unknown category');
    filter.category = category;
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(readText(search, 'Search', { max: 100 })), 'i');
    filter.$or = [
      { code: pattern },
      { name: pattern },
      { email: pattern },
      { paymentReference: pattern },
    ];
  }

  const tickets = await Ticket.find(filter).sort({ createdAt: -1 }).limit(MAX_RESULTS);
  res.json(tickets);
}

export async function getStats(req, res) {
  const open = await Ticket.countDocuments({ status: 'open' });
  const inProgress = await Ticket.countDocuments({ status: 'in-progress' });
  const resolved = await Ticket.countDocuments({ status: 'resolved' });
  res.json({ open, inProgress, resolved });
}

export async function getClusters(req, res) {
  const unresolved = await Ticket.find({ status: { $ne: 'resolved' } })
    .sort({ createdAt: -1 })
    .limit(MAX_TICKETS_TO_CLUSTER);
  res.json(clusterTickets(unresolved));
}

export async function getTicket(req, res) {
  res.json(await findTicket(req.params.id));
}

export async function assignTicket(req, res) {
  const assignee = readText(req.body?.assignee, 'Assignee', { required: false, max: 60 });
  const ticket = await findTicket(req.params.id);
  ticket.assignee = assignee;
  await ticket.save();
  res.json(ticket);
}

export async function changeStatus(req, res) {
  const { status, note } = req.body ?? {};
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Unknown status');

  const ticket = await findTicket(req.params.id);
  if (!canTransition(ticket.status, status)) {
    throw new HttpError(409, `Cannot move a ticket from ${ticket.status} to ${status}`);
  }

  let message = 'An organiser is looking into this';
  if (status === 'resolved') {
    // The participant reads this, so it cannot be empty.
    message = `Resolved: ${readText(note, 'Answer')}`;
  }
  res.json(await updateTicket(ticket, { status, author: 'organiser', message }));
}

export async function replyToTicket(req, res) {
  const message = readText(req.body?.message, 'Reply');
  const ticket = await findTicket(req.params.id);
  const updated = await updateTicket(ticket, {
    status: ticket.status,
    author: 'organiser',
    message,
  });
  res.status(201).json(updated);
}

export async function deleteTicket(req, res) {
  const ticket = await findTicket(req.params.id);
  await ticket.deleteOne();
  res.status(204).end();
}
