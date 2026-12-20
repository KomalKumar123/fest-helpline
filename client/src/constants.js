// Keep these lists in step with server/src/config/options.js.
export const EVENTS = [
  'Hackathon',
  'Robotics Challenge',
  'Dance Battle',
  'Battle of the Bands',
  'Gaming Tournament',
  'Photography Contest',
  'Whole fest or not sure',
];

// Value sent to the server -> text shown on the website.
export const CATEGORIES = {
  payment: 'Payment not confirmed',
  pass: 'Pass not showing',
  registration: 'Registration problem',
  technical: 'Website error',
  other: 'Something else',
};

export const STATUSES = {
  open: 'Open',
  'in-progress': 'In progress',
  resolved: 'Resolved',
};

export function formatDate(value) {
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}
