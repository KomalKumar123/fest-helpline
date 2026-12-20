import { Ticket } from '../models/Ticket.js';
import { HttpError } from './HttpError.js';

/**
 * Adds a line to the timeline and sets the status, both in one update.
 *
 * The filter includes the status we read earlier. If someone else changed it
 * in the meantime, nothing matches and the user is asked to reload.
 */
export async function updateTicket(ticket, { status, author, message }) {
  const updated = await Ticket.findOneAndUpdate(
    { _id: ticket._id, status: ticket.status },
    { $set: { status }, $push: { timeline: { author, message, at: new Date() } } },
    { returnDocument: 'after' },
  );
  if (!updated) {
    throw new HttpError(409, 'Someone else just updated this ticket. Reload and try again.');
  }
  return updated;
}
