// Adds sample tickets, but only to an empty database.
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { Ticket } from '../src/models/Ticket.js';

const created = { author: 'participant', message: 'Ticket created' };
const started = { author: 'organiser', message: 'An organiser is looking into this' };

// Made-up people, using the reserved example.com domain.
const samples = [
  {
    name: 'Ananya Rao', email: 'ananya@example.com', event: 'Hackathon', category: 'payment',
    paymentReference: 'DEMO-PAY-1042',
    description: 'Money was deducted but my registration still says payment pending.',
    timeline: [created],
  },
  {
    name: 'Vikram Joshi', email: 'vikram@example.com', event: 'Hackathon', category: 'payment',
    paymentReference: 'DEMO-PAY-1041',
    description: 'Amount debited from my account, but payment is pending on the website.',
    timeline: [created],
  },
  {
    name: 'Priya Nair', email: 'priya@example.com', event: 'Hackathon', category: 'payment',
    paymentReference: 'DEMO-PAY-1039',
    description: 'I paid the fee and the money got cut, status is still pending.',
    timeline: [created],
  },
  {
    name: 'Arjun Das', email: 'arjun@example.com', event: 'Gaming Tournament', category: 'payment',
    paymentReference: 'DEMO-PAY-1036',
    description: 'Payment pending even though money was deducted an hour ago.',
    timeline: [created],
  },
  {
    name: 'Meher Gill', email: 'meher@example.com', event: 'Dance Battle', category: 'payment',
    description: 'Can I get a refund? I entered the wrong category by mistake.',
    timeline: [created],
  },
  {
    name: 'Karthik S', email: 'karthik@example.com', event: 'Battle of the Bands', category: 'pass',
    paymentReference: 'DEMO-PAY-1017', assignee: 'Divya', status: 'in-progress',
    description: 'Payment is confirmed but my pass is not showing under My Passes.',
    timeline: [created, started],
  },
  {
    name: 'Zoya Ali', email: 'zoya@example.com', event: 'Dance Battle', category: 'pass',
    paymentReference: 'DEMO-PAY-1020',
    description: 'My pass does not appear after the payment was confirmed.',
    timeline: [created],
  },
  {
    name: 'Fatima Khan', email: 'fatima@example.com', event: 'Robotics Challenge', category: 'registration',
    description: 'I need to replace one team member after registering.',
    timeline: [created],
  },
  {
    name: 'Sneha Iyer', email: 'sneha@example.com', event: 'Photography Contest', category: 'technical',
    assignee: 'Imran', status: 'resolved',
    description: 'The upload button does nothing on my phone.',
    timeline: [
      created,
      started,
      { author: 'organiser', message: 'Resolved: Photos over 10 MB were failing. Larger files now work.' },
    ],
  },
];

try {
  await connectDB(process.env.MONGODB_URI);
  if ((await Ticket.countDocuments()) > 0) {
    console.log('Database already has tickets, so nothing was added.');
  } else {
    await Ticket.insertMany(samples);
    console.log(`Added ${samples.length} sample tickets.`);
  }
} catch (error) {
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
