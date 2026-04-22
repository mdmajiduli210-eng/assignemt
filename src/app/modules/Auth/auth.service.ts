import config from '../../config';
import pool from '../../DB';
import AppError from '../../errors/AppError';
import { JwtUtils } from '../../utils/jwt';
import { PasswordUtils } from '../../utils/password';
import { TUser } from '../User/user.interface';

const signUp = async (payload: TUser) => {
  const { name, email, password, phone, role } = payload;

  // Check if user already exists
  const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [
    email.toLowerCase(),
  ]);

  if (existingUser.rowCount && existingUser.rowCount > 0) {
    throw new AppError(400, 'User already exists');
  }

  const hashedPassword = await PasswordUtils.hashPassword(password as string);

  const result = await pool.query(
    'INSERT INTO users (name, email, password, phone, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role',
    [name, email.toLowerCase(), hashedPassword, phone, role || 'customer'],
  );

  return result.rows[0];
};

const signIn = async (payload: any) => {
  const { email, password } = payload;

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [
    email.toLowerCase(),
  ]);

  const user = result.rows[0];

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  const isPasswordMatched = await PasswordUtils.comparePassword(
    password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new AppError(403, 'Password does not match');
  }

  const jwtPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = JwtUtils.createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expires_in as any,
  );

  // Remove password from response
  delete user.password;

  return {
    user,
    token: accessToken,
  };
};

export const AuthServices = {
  signUp,
  signIn,
};
