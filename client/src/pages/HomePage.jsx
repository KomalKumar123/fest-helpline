import { Link } from 'react-router-dom';
import { CATEGORIES } from '../constants.js';

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>Paid, but no pass?</h1>
          <p>
            Tell the fest team what went wrong with your payment, pass or registration.
            You get a ticket code to follow the answer.
          </p>
          <div className="actions">
            <Link className="button" to="/help">Get help</Link>
            <Link className="button light" to="/track">Track my ticket</Link>
          </div>
        </div>
      </section>

      <main>
        <h2>What do you need help with?</h2>
        <ul className="topics">
          {Object.entries(CATEGORIES).map(([value, label]) => (
            <li key={value}>
              <Link to={`/help?category=${value}`}>{label}</Link>
            </li>
          ))}
        </ul>

        <h2>How it works</h2>
        <ol className="steps">
          <li>Describe the problem. Add your payment reference if you have one.</li>
          <li>Save the ticket code you get.</li>
          <li>Use the code and your email to read the answer and reply.</li>
        </ol>
      </main>
    </>
  );
}
