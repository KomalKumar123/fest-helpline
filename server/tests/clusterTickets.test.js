import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clusterTickets } from '../src/utils/clusterTickets.js';

function ticket(email, description, category = 'payment', event = 'Hackathon') {
  return { email, description, category, event };
}

test('groups the same problem written in different words', () => {
  const clusters = clusterTickets([
    ticket('a@x.com', 'Money was deducted but my registration still says payment pending.'),
    ticket('b@x.com', 'Amount debited from my account, but payment is pending on the website.'),
    ticket('c@x.com', 'I paid the fee and the money got cut, status is still pending.', 'payment', 'Dance Battle'),
    ticket('d@x.com', 'Can I get a refund? I entered the wrong category by mistake.'),
  ]);

  assert.equal(clusters.length, 1);
  assert.equal(clusters[0].people, 3);
  assert.equal(clusters[0].likelyOurSide, true);
  assert.deepEqual(clusters[0].keywords.sort(), ['deducted', 'money', 'payment', 'pending']);
  assert.equal(
    clusters[0].summary,
    '3 people reported this. Most affected: Hackathon (2 of 3 tickets).',
  );
});

test('two people make a group but not a warning', () => {
  const clusters = clusterTickets([
    ticket('a@x.com', 'Pass is not showing after payment', 'pass'),
    ticket('b@x.com', 'My pass does not appear after payment', 'pass'),
  ]);
  assert.equal(clusters[0].people, 2);
  assert.equal(clusters[0].likelyOurSide, false);
});

test('one person writing many times is not a group', () => {
  const same = ticket('a@x.com', 'Money deducted but payment pending');
  assert.deepEqual(clusterTickets([same, same, same]), []);
});

test('does not mix categories', () => {
  const text = 'The page is blank after payment';
  const clusters = clusterTickets([ticket('a@x.com', text), ticket('b@x.com', text, 'technical')]);
  assert.deepEqual(clusters, []);
});

test('messages without useful words are not grouped', () => {
  const clusters = clusterTickets([ticket('a@x.com', 'please help!'), ticket('b@x.com', '1234 ??')]);
  assert.deepEqual(clusters, []);
});
