import { useState } from 'react';

/** A text box with a button. onSend must return true if sending worked. */
export default function MessageForm({ label, buttonText, onSend }) {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    const sent = await onSend(message);
    setSending(false);
    if (sent) setMessage(''); // keep the text if it failed, so it can be sent again
  }

  return (
    <form onSubmit={handleSubmit} className="message-form">
      <label>
        {label}
        <textarea
          rows="3"
          maxLength="900"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>
      <button disabled={sending || !message.trim()}>{buttonText}</button>
    </form>
  );
}
