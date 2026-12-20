import { randomInt } from 'node:crypto';

// No 0, O, 1, I or L, because they are easy to mix up when typing a code.
const CHARACTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/** Creates a random code such as FH-7K3Q9XPM. */
export function createTicketCode() {
  let code = 'FH-';
  for (let i = 0; i < 8; i += 1) {
    code += CHARACTERS[randomInt(CHARACTERS.length)];
  }
  return code;
}
