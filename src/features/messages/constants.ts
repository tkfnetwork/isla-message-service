import { MessageTypeIdentifier } from './types';

// Maps the message type columns to their column names
export const fieldRowMapping = {
  [MessageTypeIdentifier.PRS]: [
    'key',
    'index',
    'location',
    'unknown_i_2',
    'fullName',
    'unknown_i_4',
    'unknown_i_5',
    'gender',
    'dateOfBirth',
  ],
  [MessageTypeIdentifier.DET]: [
    'key',
    'index',
    'unknown_i_2',
    'location',
    'primaryCondition',
  ],

  // Todo: Add correct mappings
  [MessageTypeIdentifier.EVT]: [],
  [MessageTypeIdentifier.MSG]: [],
} as const;

export const typeKeys = Object.keys(MessageTypeIdentifier);
