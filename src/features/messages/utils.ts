import { format } from 'date-fns';
import type { RecordRow } from '../../services/db/types';
import { fieldRowMapping, typeKeys } from './constants';
import {
  MessageTypeIdentifier,
  ParsedMessageRows,
  type PatientRecord,
} from './types';

/**
 * Parses messages into message row based on their segment identifier
 * in which line endings are not deterministic
 *
 * @param message
 */
export const parseMessageRows = (message: string): string[] =>
  message
    // Pulls everything in to 1 line so it can be split by segment identifier
    .replace(/[\r\n]+/g, '')
    .split(new RegExp(`(?=(?:${typeKeys.join('|')})\\|)`))
    .filter(Boolean);

/**
 * Format a record row into a patient record
 *
 * @param row
 */
export const formatRowToPatientRecord = ({
  raw: _,
  firstName,
  lastName,
  middleName,
  dateOfBirth,
  ...record
}: RecordRow): PatientRecord => ({
  ...record,
  dateOfBirth: dateOfBirth
    ? format(dateOfBirth.getTime(), 'yyyy-MM-dd')
    : undefined,
  fullName: {
    firstName,
    lastName,
    middleName,
  },
});

/**
 * Check if key is a valid message key identifier
 *
 * @param key
 */
export const isValidMessageKey = (key: string): key is MessageTypeIdentifier =>
  typeKeys.includes(key);

/**
 * Takes each of the split rows in the message and splits
 * each column based on '|' being the delimiter
 *
 * @param rows
 */
export const parseRowEntries = (rows: string[]) =>
  rows
    .map((message): [MessageTypeIdentifier, string[]] | undefined => {
      const splitMessage = message.split('|');
      const id = splitMessage.at(0);

      return id && isValidMessageKey(id) ? [id, splitMessage] : undefined;
    })
    .filter((entry): entry is [MessageTypeIdentifier, string[]] =>
      Boolean(entry)
    );

/**
 * Extract a set of datapoints based on their positions
 * that have been mapped and return it as a record
 *
 * @param type
 * @param keys
 * @param data
 */
export const parseDataFromRow = <
  Type extends keyof typeof fieldRowMapping,
  Keys extends (typeof fieldRowMapping)[Type][number],
>(
  type: Type,
  data?: string[]
): Record<Keys, string | undefined> =>
  Object.fromEntries(
    Object.values(fieldRowMapping[type]).map((key) => [
      key,
      data?.at(fieldRowMapping[type].indexOf(key)),
    ])
  ) as Record<Keys, string | undefined>;

/**
 * Collect all util that will parse the single string message
 * and return a record mapping the message type row to it's
 * data returning an object containing the row
 *
 * @param message
 */
export const parseAllRows = (message: string): ParsedMessageRows => {
  const splitMessages = parseMessageRows(message);
  const messageEntries = parseRowEntries(splitMessages);

  return Object.fromEntries(
    messageEntries.map(([id, messageParts]) => [
      id,
      parseDataFromRow(id, messageParts),
    ])
  ) as ParsedMessageRows;
};
