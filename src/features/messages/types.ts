import z from 'zod';
import { dataValidation, patientRecordValidation } from './validation';

export type ParsedMessageRows = Partial<z.input<typeof dataValidation>>;
export type MessageRowsByType = z.infer<typeof dataValidation>;

export type PatientRecord = z.infer<typeof patientRecordValidation>;

export const MessageTypeIdentifier = {
  MSG: 'MSG',
  EVT: 'EVT',
  PRS: 'PRS',
  DET: 'DET',
} as const;
export type MessageTypeIdentifier =
  (typeof MessageTypeIdentifier)[keyof typeof MessageTypeIdentifier];
