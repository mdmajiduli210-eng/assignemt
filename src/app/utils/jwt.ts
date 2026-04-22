import jwt, { Secret, SignOptions } from 'jsonwebtoken';

const createToken = (
  payload: Record<string, unknown>,
  secret: Secret,
  expireTime: SignOptions['expiresIn'],
) => {
  return jwt.sign(payload, secret, {
    expiresIn: expireTime,
  });
};

const verifyToken = (token: string, secret: Secret) => {
  return jwt.verify(token, secret) as jwt.JwtPayload;
};

export const JwtUtils = {
  createToken,
  verifyToken,
};
