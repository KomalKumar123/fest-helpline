import { HttpError } from './HttpError.js';

/** Checks one text value from a request and returns it without extra spaces. */
export function readText(value = '', label, { required = true, max = 1000 } = {}) {
  if (typeof value !== 'string') throw new HttpError(400, `${label} must be text`);

  const text = value.trim();
  if (required && !text) throw new HttpError(400, `${label} is required`);
  if (text.length > max) throw new HttpError(400, `${label} must be ${max} characters or fewer`);
  return text;
}
