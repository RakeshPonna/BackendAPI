import jwt, { JwtPayload, SignOptions, Secret } from 'jsonwebtoken';
import { env } from '../config/env';

export type AccessTokenPayload = {
  userId: string;
  role: string;
};

const accessOptions: SignOptions = { expiresIn: env.accessTokenTtl as unknown as SignOptions['expiresIn'] };
const refreshOptions: SignOptions = { expiresIn: env.refreshTokenTtl as unknown as SignOptions['expiresIn'] };

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload as object, env.accessTokenSecret as unknown as Secret, accessOptions);
}

export function signRefreshToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload as object, env.refreshTokenSecret as unknown as Secret, refreshOptions);
}

export function verifyAccessToken(token: string): JwtPayload & AccessTokenPayload {
  return jwt.verify(token, env.accessTokenSecret as unknown as Secret) as JwtPayload & AccessTokenPayload;
}

export function verifyRefreshToken(token: string): JwtPayload & AccessTokenPayload {
  return jwt.verify(token, env.refreshTokenSecret as unknown as Secret) as JwtPayload & AccessTokenPayload;
}
