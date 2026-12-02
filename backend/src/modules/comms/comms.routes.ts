import { Router } from 'express';
import {
  getUserNotificationsHandler,
  markNotificationReadHandler,
  markAllNotificationsReadHandler,
  dismissNotificationHandler,
} from './comms.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', getUserNotificationsHandler);
router.post('/read-all', markAllNotificationsReadHandler);
router.post('/:id/read', markNotificationReadHandler);
router.delete('/:id', dismissNotificationHandler);

export default router;
