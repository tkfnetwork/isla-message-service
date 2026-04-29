import z from 'zod';

export const recordRowValidation = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  middleName: z.string().optional(),
  dateOfBirth: z.coerce.date().optional(),
  primaryCondition: z.string().optional(),
  raw: z.string().min(2, { error: 'Invalid raw message' }),
});
