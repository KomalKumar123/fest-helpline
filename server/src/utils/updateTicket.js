import { Ticket } from '../models/Ticket.js';
import { HttpError } from './HttpError.js';

/**
 * Adds a line to the timeline and, if it is different, sets the new status.
 *
 * Two people can act at the same moment, so the filter checks the status again:
 * - A status change needs the ticket to have the status we read earlier.
 * - A reply to an unresolved ticket only needs it to be unresolved still.
 * If nothing matches, the user is asked to reload.
 */
export async function updateTicket(ticket, { status, author, message }) {
  const isReply = status === ticket.status;
  const isUnresolvedReply = isReply && status !== 'resolved';

  const filter = {
    _id: ticket._id,
    status: isUnresolvedReply ? { $ne: 'resolved' } : ticket.status,
  };
  const changes = { $push: { timeline: { author, message, at: new Date() } } };
  if (!isReply) changes.$set = { status };

  const updated = await Ticket.findOneAndUpdate(filter, changes, { returnDocument: 'after' });
  if (!updated) {
    throw new HttpError(409, 'Someone else just updated this ticket. Reload and try again.');
  }
  return updated;
}
