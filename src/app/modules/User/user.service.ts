import pool from '../../DB';
import { TUser } from './user.interface';

const getAllUsersFromDB = async () => {
  const result = await pool.query('SELECT id, name, email, phone, role FROM users');
  return result.rows;
};

const updateUserInDB = async (id: string, payload: Partial<TUser>) => {
  const { name, phone, role } = payload;
  const result = await pool.query(
    'UPDATE users SET name = COALESCE($1, name), phone = COALESCE($2, phone), role = COALESCE($3, role) WHERE id = $4 RETURNING id, name, email, phone, role',
    [name, phone, role, id],
  );
  return result.rows[0];
};

const deleteUserFromDB = async (id: string) => {
  // Check for active bookings first
  const activeBookings = await pool.query(
    "SELECT * FROM bookings WHERE customer_id = $1 AND status = 'active'",
    [id],
  );

  if (activeBookings.rowCount && activeBookings.rowCount > 0) {
    throw new Error('Cannot delete user with active bookings');
  }

  const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
};

export const UserServices = {
  getAllUsersFromDB,
  updateUserInDB,
  deleteUserFromDB,
};
