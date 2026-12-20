import mongoose from 'mongoose';
import { HttpError } from '../utils/HttpError.js';

export function notFound(req, res, next) {
  next(new HttpError(404, `No route for ${req.method} ${req.path}`));
}

// Express recognises error middleware by its four parameters.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof mongoose.Error.ValidationError) {
    const fields = Object.fromEntries(
      Object.entries(err.errors).map(([name, error]) => [
        name,
        error.name === 'CastError' ? 'Invalid value' : error.message,
      ]),
    );
    return res.status(400).json({ error: 'Please correct the highlighted fields', fields });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Something went wrong on the server' });
}
