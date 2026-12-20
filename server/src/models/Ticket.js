import mongoose from 'mongoose';
import { CATEGORIES, EVENTS, STATUSES } from '../config/options.js';
import { createTicketCode } from '../utils/ticketCode.js';

// One line in a ticket's history: a status change or a message.
const timelineSchema = new mongoose.Schema({
  author: { type: String, enum: ['participant', 'organiser'], required: true },
  message: { type: String, required: true },
  at: { type: Date, default: Date.now },
});

const ticketSchema = new mongoose.Schema(
  {
    code: { type: String, unique: true, default: createTicketCode },
    name: {
      type: String,
      trim: true,
      required: [true, 'Enter your name'],
      maxlength: [80, 'Name must be 80 characters or fewer'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, 'Enter your email'],
      maxlength: [120, 'Email must be 120 characters or fewer'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email, like name@college.edu'],
    },
    event: {
      type: String,
      required: [true, 'Choose an event'],
      enum: { values: EVENTS, message: 'Choose an event from the list' },
    },
    category: {
      type: String,
      required: [true, 'Choose the kind of problem'],
      enum: { values: CATEGORIES, message: 'Choose a problem from the list' },
    },
    paymentReference: {
      type: String,
      trim: true,
      default: '',
      maxlength: [60, 'Payment reference must be 60 characters or fewer'],
    },
    description: {
      type: String,
      trim: true,
      required: [true, 'Tell us what happened'],
      minlength: [10, 'Add a little more detail (at least 10 characters)'],
      maxlength: [2000, 'Description must be 2000 characters or fewer'],
    },
    assignee: { type: String, default: '' },
    status: { type: String, enum: STATUSES, default: 'open' },
    timeline: [timelineSchema],
  },
  { timestamps: true }, // adds createdAt and updatedAt
);

export const Ticket = mongoose.model('Ticket', ticketSchema);
