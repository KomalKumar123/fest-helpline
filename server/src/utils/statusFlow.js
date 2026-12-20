// Which statuses an organiser can choose next. resolved -> in-progress reopens.
const NEXT_STATUSES = {
  open: ['in-progress', 'resolved'],
  'in-progress': ['resolved'],
  resolved: ['in-progress'],
};

export function canTransition(from, to) {
  return NEXT_STATUSES[from].includes(to);
}
