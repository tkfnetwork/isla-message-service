import { injectable } from 'inversify';
import { DatabaseSync, StatementResultingChanges } from 'node:sqlite';
import type { PatientRecord, RecordRow } from './types';
import { format } from 'date-fns';
import { recordRowValidation } from './validation';

export interface DatabaseServiceInterface {
  client: DatabaseSync;
  getRecords: () => RecordRow[];
  createRecord: (data: RecordRow) => StatementResultingChanges;
}

@injectable()
export class DatabaseService implements DatabaseServiceInterface {
  public client = new DatabaseSync(':memory:');

  public constructor() {
    this.client.exec(`
        CREATE TABLE records (
            id                  INTEGER PRIMARY KEY AUTOINCREMENT,
            firstName           TEXT,
            middleName          TEXT,
            lastName            TEXT,
            dateOfBirth         INTEGER,
            primaryCondition    TEXT,
            raw                 TEXT NOT NULL,
            createdAt           INTEGER NOT NULL
        ) STRICT
    `);
  }

  public getRecords = (): RecordRow[] =>
    this.client
      .prepare('SELECT * FROM records')
      .all()
      .map((row) => recordRowValidation.parse(row));

  public createRecord = (data: RecordRow): StatementResultingChanges => {
    const row = recordRowValidation.parse(data);

    return this.client
      .prepare(
        `
    INSERT INTO records (firstName, lastName, middleName, dateOfBirth, primaryCondition, raw, createdAt)
    VALUES              (?,?,?,?,?,?,?)
  `
      )
      .run(
        row.firstName ?? null,
        row.lastName ?? null,
        row.middleName ?? null,
        row.dateOfBirth?.getTime() ?? null,
        row.primaryCondition ?? null,
        row.raw,
        new Date().getTime()
      );
  };
}
