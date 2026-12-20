import { Router } from 'express';
import mongoose from 'mongoose';
import * as desk from '../controllers/deskController.js';
import { HttpError } from '../utils/HttpError.js';

const router = Router();

router.param('id', (req, res, next, id) => {
  next(mongoose.isValidObjectId(id) ? undefined : new HttpError(400, 'Invalid ticket id'));
});

router.get('/stats', desk.getStats);
router.get('/clusters', desk.getClusters);
router.get('/tickets', desk.listTickets);
router.get('/tickets/:id', desk.getTicket);
router.patch('/tickets/:id', desk.assignTicket);
router.patch('/tickets/:id/status', desk.changeStatus);
router.post('/tickets/:id/replies', desk.replyToTicket);
router.delete('/tickets/:id', desk.deleteTicket);

export default router;
