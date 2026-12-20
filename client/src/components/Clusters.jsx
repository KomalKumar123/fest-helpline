import { Link } from 'react-router-dom';
import { CATEGORIES } from '../constants.js';

/** Shows groups of similar tickets, each with a short summary. */
export default function Clusters({ clusters }) {
  if (clusters.length === 0) {
    return <p className="muted">No repeated problems right now.</p>;
  }

  return (
    <div className="clusters">
      {clusters.map((cluster) => (
        <article
          key={cluster.tickets[0]._id}
          className={cluster.likelyOurSide ? 'cluster warning' : 'cluster'}
        >
          <h3>{CATEGORIES[cluster.category]}</h3>
          {cluster.likelyOurSide && <p className="alert">Probably a problem on our side</p>}
          <p>{cluster.summary}</p>
          {cluster.keywords.length > 0 && (
            <p>Words people use: <strong>{cluster.keywords.join(', ')}</strong></p>
          )}
          <blockquote>{cluster.example}</blockquote>
          <details>
            <summary>Show {cluster.tickets.length} tickets</summary>
            <ul>
              {cluster.tickets.map((ticket) => (
                <li key={ticket._id}>
                  <Link to={`/desk/${ticket._id}`}>{ticket.name}</Link>, {ticket.event}
                </li>
              ))}
            </ul>
          </details>
        </article>
      ))}
    </div>
  );
}
