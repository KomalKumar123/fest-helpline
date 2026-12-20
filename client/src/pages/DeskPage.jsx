import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { clearPasscode, getClusters, getPasscode, getStats, getTickets, savePasscode } from '../api.js';
import Clusters from '../components/Clusters.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { CATEGORIES, formatDate, STATUSES } from '../constants.js';

const NO_FILTERS = { search: '', status: '', category: '' };

export default function DeskPage() {
  const [signedIn, setSignedIn] = useState(Boolean(getPasscode()));
  const [passcode, setPasscode] = useState('');
  const [stats, setStats] = useState(null);
  const [clusters, setClusters] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [error, setError] = useState('');

  async function loadDesk(currentFilters) {
    setError('');
    try {
      setStats(await getStats());
      setClusters(await getClusters());
      setTickets(await getTickets(currentFilters));
    } catch (err) {
      setError(err.message);
      if (err.status === 401) signOut(); // wrong passcode
    }
  }

  useEffect(() => {
    if (signedIn) loadDesk(filters);
  }, [signedIn]);

  function signIn(event) {
    event.preventDefault();
    savePasscode(passcode);
    setPasscode('');
    setSignedIn(true);
  }

  function signOut() {
    clearPasscode();
    setStats(null);
    setSignedIn(false);
  }

  function handleFilterChange(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
  }

  function applyFilters(event) {
    event.preventDefault();
    loadDesk(filters);
  }

  function resetFilters() {
    setFilters(NO_FILTERS);
    loadDesk(NO_FILTERS);
  }

  if (!signedIn) {
    return (
      <main className="narrow">
        <h1>Organiser sign in</h1>
        <ErrorMessage>{error}</ErrorMessage>
        <form onSubmit={signIn}>
          <label>
            Passcode
            <input type="password" value={passcode} onChange={(event) => setPasscode(event.target.value)} />
          </label>
          <button disabled={!passcode}>Open the help desk</button>
        </form>
      </main>
    );
  }

  return (
    <main>
      <div className="heading-row">
        <h1>Help desk</h1>
        <button type="button" className="light" onClick={signOut}>Sign out</button>
      </div>
      <ErrorMessage onRetry={() => loadDesk(filters)}>{error}</ErrorMessage>
      {!stats && !error && <p className="muted">Loading the help desk…</p>}

      {stats && (
        <>
          <p className="stats">
            <span><strong>{stats.open}</strong> open</span>
            <span><strong>{stats.inProgress}</strong> in progress</span>
            <span><strong>{stats.resolved}</strong> resolved</span>
          </p>

          <h2>What people are reporting</h2>
          <Clusters clusters={clusters} />

          <h2>All tickets</h2>
          <form onSubmit={applyFilters} className="filters">
            <input
              name="search" aria-label="Search" maxLength="100"
              placeholder="Code, name, email or payment reference"
              value={filters.search} onChange={handleFilterChange}
            />
            <select name="status" aria-label="Status" value={filters.status} onChange={handleFilterChange}>
              <option value="">Any status</option>
              {Object.entries(STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <select name="category" aria-label="Problem" value={filters.category} onChange={handleFilterChange}>
              <option value="">Any problem</option>
              {Object.entries(CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <button>Search</button>
            <button type="button" className="light" onClick={resetFilters}>Reset</button>
          </form>

          {tickets.length === 0 && <p className="muted">No tickets match.</p>}
          <ul className="tickets">
            {tickets.map((ticket) => (
              <li key={ticket._id}>
                <div>
                  <Link to={`/desk/${ticket._id}`}>{ticket.name}: {CATEGORIES[ticket.category]}</Link>
                  <span className="muted">{ticket.event}, {ticket.assignee || 'not assigned'}</span>
                </div>
                <span className={`status ${ticket.status}`}>{STATUSES[ticket.status]}</span>
                <span className="muted">{formatDate(ticket.createdAt)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
