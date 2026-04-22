import express from 'express';
import auth from '../../middlewares/auth';
import { BookingControllers } from './booking.controller';

const router = express.Router();

router.post('/', auth('admin', 'customer'), BookingControllers.createBooking);

router.get('/', auth('admin', 'customer'), BookingControllers.getAllBookings);

router.put('/:bookingId', auth('admin', 'customer'), BookingControllers.updateBookingStatus);

export const BookingRoutes = router;
