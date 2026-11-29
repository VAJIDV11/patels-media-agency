import express from 'express';
import {
  createBooking,
  getAvailableSlots,
  getBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/available-slots', getAvailableSlots);
router.use(protect);
router.get('/', getBookings);
router.post('/', createBooking);
router.put('/:id/status', updateBookingStatus);

export default router;
