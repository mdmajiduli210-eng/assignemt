import pool from '../../DB';
import AppError from '../../errors/AppError';
import { TBooking } from './booking.interface';

const createBookingInDB = async (payload: TBooking) => {
  const { customer_id, vehicle_id, rent_start_date, rent_end_date } = payload;

  const vehicleResult = await pool.query('SELECT * FROM vehicles WHERE id = $1', [vehicle_id]);
  const vehicle = vehicleResult.rows[0];

  if (!vehicle) throw new AppError(404, 'Vehicle not found');
  if (vehicle.availability_status !== 'available') throw new AppError(400, 'Vehicle is not available');

  const startDate = new Date(rent_start_date);
  const endDate = new Date(rent_end_date);
  const durationInDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  if (durationInDays <= 0) throw new AppError(400, 'End date must be after start date');

  const total_price = durationInDays * Number(vehicle.daily_rent_price);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const bookingResult = await client.query(
      'INSERT INTO bookings (customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, 'active'],
    );
    await client.query("UPDATE vehicles SET availability_status = 'booked' WHERE id = $1", [vehicle_id]);
    await client.query('COMMIT');

    return {
      ...bookingResult.rows[0],
      vehicle: {
        vehicle_name: vehicle.vehicle_name,
        daily_rent_price: vehicle.daily_rent_price,
      },
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getAllBookingsFromDB = async (user: any) => {
  let query = `
    SELECT b.*, 
           json_build_object('name', u.name, 'email', u.email) as customer,
           json_build_object('vehicle_name', v.vehicle_name, 'registration_number', v.registration_number, 'type', v.type) as vehicle
    FROM bookings b
    JOIN users u ON b.customer_id = u.id
    JOIN vehicles v ON b.vehicle_id = v.id
  `;
  let params: any[] = [];

  if (user.role === 'customer') {
    query += ' WHERE b.customer_id = $1';
    params.push(user.id);
  }

  const result = await pool.query(query, params);
  
  // Format for customer view (remove sensitive info)
  if (user.role === 'customer') {
    return result.rows.map(row => {
      delete row.customer;
      return row;
    });
  }
  
  return result.rows;
};

const updateBookingStatusInDB = async (id: string, payload: Partial<TBooking>, user: any) => {
  const { status } = payload;
  const bookingResult = await pool.query('SELECT * FROM bookings WHERE id = $1', [id]);
  const booking = bookingResult.rows[0];

  if (!booking) throw new AppError(404, 'Booking not found');

  if (user.role === 'customer') {
    if (booking.customer_id !== user.id) throw new AppError(403, 'Unauthorized');
    if (status !== 'cancelled') throw new AppError(400, 'Customers can only cancel');
    if (new Date() >= new Date(booking.rent_start_date)) throw new AppError(400, 'Cannot cancel after start date');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query('UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *', [status, id]);
    if (status === 'returned' || status === 'cancelled') {
      await client.query("UPDATE vehicles SET availability_status = 'available' WHERE id = $1", [booking.vehicle_id]);
    }
    await client.query('COMMIT');

    const updatedBooking = result.rows[0];
    if (status === 'returned') {
      updatedBooking.vehicle = { availability_status: 'available' };
    }

    return updatedBooking;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const BookingServices = {
  createBookingInDB,
  getAllBookingsFromDB,
  updateBookingStatusInDB,
};
