import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import config from '../config';
import AppError from '../errors/AppError';
import { JwtUtils } from '../utils/jwt';

const auth = (...requiredRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization?.split(' ')[1];

      if (!token) {
        throw new AppError(401, 'You are not authorized!');
      }

      // Check if the token is valid
      const decoded = JwtUtils.verifyToken(
        token,
        config.jwt_access_secret as string,
      ) as JwtPayload;

      const { role } = decoded;

      if (requiredRoles.length && !requiredRoles.includes(role)) {
        throw new AppError(403, 'You are not authorized!');
      }

      req.user = decoded as JwtPayload;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
