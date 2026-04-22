import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { BookingServices } from './booking.service';

const createBooking = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingServices.createBookingInDB({
    ...req.body,
    customer_id: req.user.id,
  });

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Booking created successfully',
    data: result,
  });
});

const getAllBookings = catchAsync(async (req: Request, res: Response) => {
  const result = await BookingServices.getAllBookingsFromDB(req.user);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: req.user.role === 'customer' ? 'Your bookings retrieved successfully' : 'Bookings retrieved successfully',
    data: result,
  });
});

const updateBookingStatus = catchAsync(async (req: Request, res: Response) => {
  const { bookingId } = req.params;
  const result = await BookingServices.updateBookingStatusInDB(bookingId as string, req.body, req.user);

  let message = 'Booking status updated successfully';
  if (req.body.status === 'cancelled') {
    message = 'Booking cancelled successfully';
  } else if (req.body.status === 'returned') {
    message = 'Booking marked as returned. Vehicle is now available';
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message,
    data: result,
  });
});

export const BookingControllers = {
  createBooking,
  getAllBookings,
  updateBookingStatus,
};
