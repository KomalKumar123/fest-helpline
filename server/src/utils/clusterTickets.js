// Two messages are "similar" when at least 30% of their words are shared.
const MIN_SIMILARITY = 0.3;

// If this many different people have the same problem, it is probably our fault.
const LIKELY_OUR_SIDE = 3;

// Words that say nothing about the problem.
const COMMON_WORDS = [
  'the', 'and', 'but', 'for', 'was', 'is', 'are', 'has', 'have', 'had', 'not', 'does', 'did',
  'from', 'with', 'this', 'that', 'it', 'its', 'my', 'me', 'you', 'your', 'we', 'our', 'in', 'on',
  'at', 'to', 'of', 'an', 'got', 'get', 'can', 'still', 'after', 'when', 'please', 'help', 'sir',
];

// Different words people use for the same thing.
const SAME_MEANING = {
  amount: 'money',
  fee: 'money',
  debited: 'deducted',
  charged: 'deducted',
  cut: 'deducted',
  paid: 'payment',
  pay: 'payment',
  passes: 'pass',
  qr: 'pass',
  show: 'showing',
  shown: 'showing',
  visible: 'showing',
  appear: 'showing',
  appearing: 'showing',
};

/** "Amount was debited!" -> Set { 'money', 'deducted' } */
function getWords(text) {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  const useful = words.filter((word) => word.length > 1 && !COMMON_WORDS.includes(word));
  return new Set(useful.map((word) => SAME_MEANING[word] ?? word));
}

/** Shared words divided by all words: 0 = nothing in common, 1 = same words. */
function getSimilarity(wordsA, wordsB) {
  const shared = [...wordsA].filter((word) => wordsB.has(word)).length;
  const total = new Set([...wordsA, ...wordsB]).size;
  return total === 0 ? 0 : shared / total;
}

/** Counts each value: ['a', 'b', 'a'] -> [['a', 2], ['b', 1]], highest first. */
function countValues(values) {
  const counts = new Map();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}

/** Describes a group, so an organiser need not open every ticket in it. */
function summarise(group) {
  const { tickets } = group;
  const people = new Set(tickets.map((ticket) => ticket.email)).size;
  const [topEvent, topCount] = countValues(tickets.map((ticket) => ticket.event))[0];

  // Words used in more than half of the messages.
  const allWords = tickets.flatMap((ticket) => [...getWords(ticket.description)]);
  const keywords = countValues(allWords)
    .filter(([, count]) => count > tickets.length / 2)
    .slice(0, 5)
    .map(([word]) => word);

  return {
    category: group.category,
    people,
    likelyOurSide: people >= LIKELY_OUR_SIDE,
    summary: `${people} people reported this. Most affected: ${topEvent} (${topCount} of ${tickets.length} tickets).`,
    keywords,
    example: tickets[0].description,
    tickets: tickets.map(({ _id, code, name, event }) => ({ _id, code, name, event })),
  };
}

/** Puts tickets that describe the same problem into groups. */
export function clusterTickets(tickets) {
  const groups = [];

  for (const ticket of tickets) {
    const words = getWords(ticket.description);

    // Compare with the first ticket of every group in the same category.
    const match = groups.find(
      (group) =>
        group.category === ticket.category && getSimilarity(group.words, words) >= MIN_SIMILARITY,
    );

    if (match) {
      match.tickets.push(ticket);
    } else {
      groups.push({ category: ticket.category, words, tickets: [ticket] });
    }
  }

  return groups
    .map(summarise)
    .filter((cluster) => cluster.people > 1) // one person writing twice is not a pattern
    .sort((a, b) => b.people - a.people);
}
