import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

const port = process.env.PORT || 5000;

try {
  const app = createApp(process.env.ORGANISER_PASSCODE);
  await connectDB(process.env.MONGODB_URI);
  app.listen(port, (error) => {
    if (error) throw error;
    console.log(`API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error('Could not start the server:', error.message);
  process.exit(1);
}
