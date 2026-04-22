import pool from '../../DB';
import AppError from '../../errors/AppError';
import { TVehicle } from './vehicle.interface';

const createVehicleInDB = async (payload: TVehicle) => {
  const { vehicle_name, type, registration_number, daily_rent_price, availability_status } = payload;

  const result = await pool.query(
    'INSERT INTO vehicles (vehicle_name, type, registration_number, daily_rent_price, availability_status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [vehicle_name, type, registration_number, daily_rent_price, availability_status || 'available'],
  );
  return result.rows[0];
};

const getAllVehiclesFromDB = async () => {
  const result = await pool.query('SELECT * FROM vehicles');
  return result.rows;
};

const getSingleVehicleFromDB = async (id: string) => {
  const result = await pool.query('SELECT * FROM vehicles WHERE id = $1', [id]);
  return result.rows[0];
};

const updateVehicleInDB = async (id: string, payload: Partial<TVehicle>) => {
  const { vehicle_name, type, registration_number, daily_rent_price, availability_status } = payload;
  const result = await pool.query(
    'UPDATE vehicles SET vehicle_name = COALESCE($1, vehicle_name), type = COALESCE($2, type), registration_number = COALESCE($3, registration_number), daily_rent_price = COALESCE($4, daily_rent_price), availability_status = COALESCE($5, availability_status) WHERE id = $6 RETURNING *',
    [vehicle_name, type, registration_number, daily_rent_price, availability_status, id],
  );
  return result.rows[0];
};

const deleteVehicleFromDB = async (id: string) => {
  // Check for active bookings
  const activeBookings = await pool.query(
    "SELECT * FROM bookings WHERE vehicle_id = $1 AND status = 'active'",
    [id],
  );

  if (activeBookings.rowCount && activeBookings.rowCount > 0) {
    throw new AppError(400, 'Cannot delete vehicle with active bookings');
  }

  const result = await pool.query('DELETE FROM vehicles WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
};

export const VehicleServices = {
  createVehicleInDB,
  getAllVehiclesFromDB,
  getSingleVehicleFromDB,
  updateVehicleInDB,
  deleteVehicleFromDB,
};
