import { formatDate } from '../constants.js';

export default function Timeline({ entries }) {
  return (
    <ol className="timeline">
      {entries.map((entry) => (
        <li key={entry._id} className={entry.author}>
          <span className="muted">
            {entry.author === 'organiser' ? 'Organiser' : 'Participant'}, {formatDate(entry.at)}
          </span>
          <p>{entry.message}</p>
        </li>
      ))}
    </ol>
  );
}
