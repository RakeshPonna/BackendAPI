import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('4000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  ACCESS_TOKEN_SECRET: z.string().min(32, 'ACCESS_TOKEN_SECRET must be at least 32 chars'),
  REFRESH_TOKEN_SECRET: z.string().min(32, 'REFRESH_TOKEN_SECRET must be at least 32 chars'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL: z.string().default('7d'),
  CORS_ORIGIN: z.string().optional(),
  COOKIE_SECURE: z.string().optional()
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const values = parsed.data;

export const env = {
  port: parseInt(values.PORT, 10),
  nodeEnv: values.NODE_ENV,
  mongodbUri: values.MONGODB_URI,
  accessTokenSecret: values.ACCESS_TOKEN_SECRET,
  refreshTokenSecret: values.REFRESH_TOKEN_SECRET,
  accessTokenTtl: values.ACCESS_TOKEN_TTL,
  refreshTokenTtl: values.REFRESH_TOKEN_TTL,
  corsOrigins: (values.CORS_ORIGIN ? values.CORS_ORIGIN.split(',') : ['http://localhost:3000']).map(s => s.trim()),
  cookieSecure: values.COOKIE_SECURE === 'true'
};

export type Env = typeof env;
