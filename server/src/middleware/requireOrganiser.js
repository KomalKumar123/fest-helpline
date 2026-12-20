import { HttpError } from '../utils/HttpError.js';

/** Lets a request through only if it carries the organiser passcode. */
export function requireOrganiser(passcode) {
  return (req, res, next) => {
    if (req.get('x-organiser-passcode') !== passcode) {
      throw new HttpError(401, 'That passcode is not correct');
    }
    next();
  };
}
