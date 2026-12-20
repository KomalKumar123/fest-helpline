import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { assignTicket, changeStatus, deleteTicket, getTicket, replyToTicket } from '../api.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import MessageForm from '../components/MessageForm.jsx';
import Timeline from '../components/Timeline.jsx';
import { CATEGORIES, formatDate, STATUSES } from '../constants.js';

export default function DeskTicketPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState('');

  // Runs one API call, then shows the updated ticket or the error.
  async function run(apiCall) {
    setError('');
    try {
      const updated = await apiCall();
      setTicket(updated);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  useEffect(() => {
    run(async () => {
      const loaded = await getTicket(id);
      setAssignee(loaded.assignee);
      return loaded;
    });
  }, [id]);

  async function handleDelete() {
    if (!window.confirm('Delete this ticket and all its messages? This cannot be undone.')) return;
    const deleted = await run(() => deleteTicket(id));
    if (deleted) navigate('/desk');
  }

  function handleAssign(event) {
    event.preventDefault();
    run(() => assignTicket(id, assignee));
  }

  if (!ticket) {
    return (
      <main>
        <Link to="/desk">Back to the help desk</Link>
        <ErrorMessage>{error}</ErrorMessage>
      </main>
    );
  }

  return (
    <main>
      <Link to="/desk">Back to the help desk</Link>
      <h1>{CATEGORIES[ticket.category]}</h1>
      <span className={`status ${ticket.status}`}>{STATUSES[ticket.status]}</span>
      <ErrorMessage>{error}</ErrorMessage>

      <div className="ticket-page">
        <section>
          <p className="description">{ticket.description}</p>
          {ticket.status !== 'in-progress' && (
            <button type="button" onClick={() => run(() => changeStatus(id, 'in-progress'))}>
              {ticket.status === 'open' ? 'Start working on it' : 'Reopen'}
            </button>
          )}

          <h2>Updates</h2>
          <Timeline entries={ticket.timeline} />

          <MessageForm
            label={`Reply to ${ticket.name}`}
            buttonText="Send reply"
            onSend={(message) => run(() => replyToTicket(id, message))}
          />
          {ticket.status !== 'resolved' && (
            <MessageForm
              label="Solved? Explain what you did"
              buttonText="Mark as resolved"
              onSend={(note) => run(() => changeStatus(id, 'resolved', note))}
            />
          )}
        </section>

        <aside>
          <dl>
            <dt>Ticket code</dt><dd>{ticket.code}</dd>
            <dt>Name</dt><dd>{ticket.name}</dd>
            <dt>Email</dt><dd>{ticket.email}</dd>
            <dt>Event</dt><dd>{ticket.event}</dd>
            <dt>Payment reference</dt><dd>{ticket.paymentReference || 'Not given'}</dd>
            <dt>Received</dt><dd>{formatDate(ticket.createdAt)}</dd>
          </dl>
          <form onSubmit={handleAssign}>
            <label>
              Assigned to
              <input value={assignee} maxLength="60" onChange={(event) => setAssignee(event.target.value)} />
            </label>
            <button className="light" disabled={assignee === ticket.assignee}>Save</button>
          </form>
          <button type="button" className="danger" onClick={handleDelete}>Delete ticket</button>
        </aside>
      </div>
    </main>
  );
}
