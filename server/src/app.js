import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { requireOrganiser } from './middleware/requireOrganiser.js';
import deskRoutes from './routes/deskRoutes.js';
import participantRoutes from './routes/participantRoutes.js';

// The app is built here but started in server.js, so tests can use it directly.
export function createApp(organiserPasscode) {
  if (!organiserPasscode) {
    throw new Error('ORGANISER_PASSCODE is not set. Copy .env.example to .env first.');
  }

  const app = express();
  app.use(express.json());

  app.use('/api/tickets', participantRoutes);
  app.use('/api/desk', requireOrganiser(organiserPasscode), deskRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
