import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { sendMessage, trackTicket } from '../api.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import MessageForm from '../components/MessageForm.jsx';
import Timeline from '../components/Timeline.jsx';
import { CATEGORIES, STATUSES } from '../constants.js';

export default function TrackPage() {
  // After creating a ticket, HelpPage sends us here with its code and email.
  const { state } = useLocation();
  const [code, setCode] = useState(state?.code ?? '');
  const [email, setEmail] = useState(state?.email ?? '');
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');

  async function loadTicket() {
    setError('');
    try {
      setTicket(await trackTicket(code, email));
    } catch (err) {
      setError(err.message);
    }
  }

  // Open the ticket straight away if we already know the code and email.
  useEffect(() => {
    if (state?.code) loadTicket();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    loadTicket();
  }

  async function handleSend(message) {
    setError('');
    try {
      setTicket(await sendMessage(ticket.code, ticket.email, message));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  if (!ticket) {
    return (
      <main className="narrow">
        <h1>Track your ticket</h1>
        <ErrorMessage>{error}</ErrorMessage>
        <form onSubmit={handleSubmit}>
          <label>
            Ticket code
            <input value={code} placeholder="FH-7K3Q9XPM" onChange={(event) => setCode(event.target.value)} />
          </label>
          <label>
            Email you used
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <button>Show my ticket</button>
        </form>
      </main>
    );
  }

  return (
    <main className="narrow">
      {state?.isNew && (
        <p className="success">We have your request. Save this code: you need it to see the answer.</p>
      )}

      <section className="stub">
        <div>
          <h1>{CATEGORIES[ticket.category]}</h1>
          <p>{ticket.event}</p>
          <p>{ticket.name}</p>
        </div>
        <div className="stub-code">
          <span>Ticket code</span>
          <strong>{ticket.code}</strong>
          <span className={`status ${ticket.status}`}>{STATUSES[ticket.status]}</span>
        </div>
      </section>

      <p className="description">{ticket.description}</p>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="heading-row">
        <h2>Updates</h2>
        <button type="button" className="light" onClick={loadTicket}>Check for updates</button>
      </div>
      <Timeline entries={ticket.timeline} />

      <MessageForm
        label={ticket.status === 'resolved' ? 'Not solved? Write back to open it again' : 'Add a message'}
        buttonText="Send message"
        onSend={handleSend}
      />
    </main>
  );
}
