import express from 'express';
import { createContact, getContacts, replyContact } from '../controllers/contactController.js';
import { optionalProtect, protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.post('/', optionalProtect, createContact);
router.get('/', protect, getContacts);
router.put('/:id/reply', protect, authorize('admin', 'team'), replyContact);

export default router;
