import { parse } from 'date-fns';
import z from 'zod';
import { MessageTypeIdentifier } from './types';

const hl7Date = z
  .string()
  .transform((value) => parse(value, 'yyyyMMdd', new Date()))
  .pipe(z.date());

export const patientRecordValidation = z.object({
  fullName: z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    middleName: z.string().optional(),
  }),
  dateOfBirth: z.string().optional(),
  primaryCondition: z.string().optional(),
});

export const dataValidation = z.object({
  [MessageTypeIdentifier.PRS]: z.object({
    fullName: z.string().optional(),
    dateOfBirth: hl7Date.optional(),
  }),
  [MessageTypeIdentifier.DET]: z.object({
    primaryCondition: z.string().optional(),
  }),

  // Todo: Add mapping from row
  [MessageTypeIdentifier.EVT]: z.object().optional(),
  [MessageTypeIdentifier.MSG]: z.object().optional(),
});
