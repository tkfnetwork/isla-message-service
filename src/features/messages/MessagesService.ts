import { inject, injectable } from 'inversify';
import z, { ZodError } from 'zod';
import { TYPES } from '../../container/TYPES';
import { BadRequestError, InternalServerError } from '../../lib';
import type { DatabaseServiceInterface } from '../../services';
import { RecordRow } from '../../services/db/types';
import { MessageTypeIdentifier, PatientRecord } from './types';
import { formatRowToPatientRecord, parseAllRows } from './utils';
import { dataValidation } from './validation';

export interface MessagesServiceInterface {
  getAll: () => PatientRecord[];
  process: (message: string) => PatientRecord;
}

@injectable()
export class MessagesService implements MessagesServiceInterface {
  public constructor(
    @inject(TYPES.DatabaseService) private db: DatabaseServiceInterface
  ) {}

  public getAll = (): PatientRecord[] => {
    const rows = this.db.getRecords();

    return rows.map(formatRowToPatientRecord);
  };

  public process = (message: string): PatientRecord => {
    try {
      const data = parseAllRows(message);
      const validatedData = dataValidation.parse(data);

      const { primaryCondition } = validatedData[MessageTypeIdentifier.DET];
      const { fullName, dateOfBirth } =
        validatedData[MessageTypeIdentifier.PRS];

      const [lastName, firstName, middleName] = fullName?.split('^') ?? [];

      const row: RecordRow = {
        firstName,
        lastName,
        middleName,
        dateOfBirth,
        primaryCondition,
        raw: message,
      };

      const result = this.db.createRecord(row);

      if (!result.changes) {
        throw new InternalServerError('There was a problem saving the record');
      }

      return formatRowToPatientRecord(row);
    } catch (e) {
      if (e instanceof ZodError) {
        throw new BadRequestError('Invalid data in row', z.flattenError(e));
      }

      throw e;
    }
  };
}
