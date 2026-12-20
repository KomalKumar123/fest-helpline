// Every request to the server goes through this file.

const PASSCODE_KEY = 'organiser-passcode';

// sessionStorage is cleared when the browser tab is closed.
export const getPasscode = () => sessionStorage.getItem(PASSCODE_KEY);
export const savePasscode = (passcode) => sessionStorage.setItem(PASSCODE_KEY, passcode);
export const clearPasscode = () => sessionStorage.removeItem(PASSCODE_KEY);

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (path.startsWith('/desk')) headers['x-organiser-passcode'] = getPasscode() ?? '';

  let response;
  try {
    response = await fetch(`/api${path}`, { method, headers, body: JSON.stringify(body) });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  if (response.status === 204) return null; // 204 means "done, nothing to send back"

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.error ?? 'The server is not responding. Try again in a moment.');
    error.status = response.status;
    error.fields = data?.fields ?? {};
    throw error;
  }
  return data;
}

// Participants
export const createTicket = (ticket) => request('POST', '/tickets', ticket);
export const trackTicket = (code, email) => request('POST', '/tickets/track', { code, email });
export const sendMessage = (code, email, message) =>
  request('POST', '/tickets/reply', { code, email, message });

// Organisers
export const getStats = () => request('GET', '/desk/stats');
export const getClusters = () => request('GET', '/desk/clusters');
export const getTickets = (filters) => request('GET', `/desk/tickets?${new URLSearchParams(filters)}`);
export const getTicket = (id) => request('GET', `/desk/tickets/${id}`);
export const assignTicket = (id, assignee) => request('PATCH', `/desk/tickets/${id}`, { assignee });
export const changeStatus = (id, status, note) =>
  request('PATCH', `/desk/tickets/${id}/status`, { status, note });
export const replyToTicket = (id, message) =>
  request('POST', `/desk/tickets/${id}/replies`, { message });
export const deleteTicket = (id) => request('DELETE', `/desk/tickets/${id}`);
