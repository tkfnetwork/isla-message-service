import z from 'zod';

const optionalString = z
  .string()
  .nullish()
  .transform((value) => value ?? undefined);

export const recordRowValidation = z.object({
  firstName: optionalString,
  lastName: optionalString,
  middleName: optionalString,
  dateOfBirth: z
    .coerce.date()
    .nullish()
    .transform((value) => value ?? undefined),
  primaryCondition: optionalString,
  raw: z.string().min(2, { error: 'Invalid raw message' }),
});
