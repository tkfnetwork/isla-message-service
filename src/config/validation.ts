import { z } from 'zod';

export const envValidation = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .optional()
    .default('development'),
  API_PORT: z.coerce.number().optional().default(8008),
  LOG_LEVEL: z
    .enum(['info', 'debug', 'warn', 'error', 'http'])
    .optional()
    .default('http'),
});
