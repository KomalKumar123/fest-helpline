import { Ticket } from '../models/Ticket.js';
import { HttpError } from '../utils/HttpError.js';
import { readText } from '../utils/readText.js';
import { updateTicket } from '../utils/updateTicket.js';

/** Finds a ticket by code AND email, so a code alone does not open it. */
async function findOwnTicket(body) {
  const code = readText(body?.code, 'Ticket code').toUpperCase();
  const email = readText(body?.email, 'Email').toLowerCase();

  const ticket = await Ticket.findOne({ code, email });
  if (!ticket) {
    throw new HttpError(404, 'No ticket matches that code and email. Check both and try again.');
  }
  return ticket;
}

export async function createTicket(req, res) {
  // Take only these fields, so nobody can send their own status or timeline.
  const { name, email, event, category, paymentReference, description } = req.body ?? {};

  const ticket = await Ticket.create({
    name,
    email,
    event,
    category,
    paymentReference,
    description,
    timeline: [{ author: 'participant', message: 'Ticket created' }],
  });
  res.status(201).json(ticket);
}

// This is a POST so that the email is in the body and not in the URL.
export async function trackTicket(req, res) {
  const ticket = await findOwnTicket(req.body);
  res.json(ticket);
}

export async function replyToTicket(req, res) {
  const message = readText(req.body?.message, 'Message');
  const ticket = await findOwnTicket(req.body);

  // Replying to a resolved ticket means it is not solved, so open it again.
  const status = ticket.status === 'resolved' ? 'open' : ticket.status;
  const updated = await updateTicket(ticket, { status, author: 'participant', message });
  res.status(201).json(updated);
}
