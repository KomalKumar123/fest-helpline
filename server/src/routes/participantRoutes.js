import { Router } from 'express';
import { createTicket, replyToTicket, trackTicket } from '../controllers/participantController.js';

const router = Router();

router.post('/', createTicket);
router.post('/track', trackTicket);
router.post('/reply', replyToTicket);

export default router;
