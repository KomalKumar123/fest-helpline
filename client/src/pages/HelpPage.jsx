import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createTicket } from '../api.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { CATEGORIES, EVENTS } from '../constants.js';

export default function HelpPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: '',
    email: '',
    event: '',
    category: searchParams.get('category') ?? '', // set by the links on the home page
    paymentReference: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const needsPayment = form.category === 'payment' || form.category === 'pass';

  // Each input has a name that matches a key in the form state.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    setSaving(true);
    try {
      const paymentReference = needsPayment ? form.paymentReference : '';
      const ticket = await createTicket({ ...form, paymentReference });
      navigate('/track', { state: { code: ticket.code, email: ticket.email, isNew: true } });
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.fields ?? {});
      setSaving(false);
    }
  }

  return (
    <main className="narrow">
      <h1>Tell us what went wrong</h1>
      <ErrorMessage>{error}</ErrorMessage>

      <form onSubmit={handleSubmit} noValidate>
        <label>
          What is the problem?
          <select name="category" value={form.category} onChange={handleChange}>
            <option value="">Choose one</option>
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <span className="field-error">{fieldErrors.category}</span>
        </label>

        <label>
          Which event?
          <select name="event" value={form.event} onChange={handleChange}>
            <option value="">Choose one</option>
            {EVENTS.map((name) => <option key={name}>{name}</option>)}
          </select>
          <span className="field-error">{fieldErrors.event}</span>
        </label>

        {needsPayment && (
          <label>
            Payment reference (optional)
            <input name="paymentReference" maxLength="60" value={form.paymentReference} onChange={handleChange} />
            <span className="muted">
              The transaction ID from your bank or UPI app. Never send a PIN, OTP or card number.
            </span>
            <span className="field-error">{fieldErrors.paymentReference}</span>
          </label>
        )}

        <label>
          What happened?
          <textarea name="description" rows="5" maxLength="2000" value={form.description} onChange={handleChange} />
          <span className="field-error">{fieldErrors.description}</span>
        </label>

        <label>
          Your name
          <input name="name" autoComplete="name" maxLength="80" value={form.name} onChange={handleChange} />
          <span className="field-error">{fieldErrors.name}</span>
        </label>

        <label>
          Email you registered with
          <input name="email" type="email" autoComplete="email" maxLength="120" value={form.email} onChange={handleChange} />
          <span className="field-error">{fieldErrors.email}</span>
        </label>

        <button disabled={saving}>{saving ? 'Sending…' : 'Send to the fest team'}</button>
      </form>
    </main>
  );
}
