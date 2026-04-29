import z from 'zod';
import { dataValidation } from './validation';

export type ParsedMessageRows = Partial<z.input<typeof dataValidation>>;
export type MessageRowsByType = z.infer<typeof dataValidation>;

export type PatientRecord = {
  fullName: {
    firstName?: string | undefined;
    lastName?: string | undefined;
    middleName?: string | undefined;
  };
  dateOfBirth?: string | undefined;
  primaryCondition?: string | undefined;
};

export const MessageTypeIdentifier = {
  MSG: 'MSG',
  EVT: 'EVT',
  PRS: 'PRS',
  DET: 'DET',
} as const;
export type MessageTypeIdentifier =
  (typeof MessageTypeIdentifier)[keyof typeof MessageTypeIdentifier];
