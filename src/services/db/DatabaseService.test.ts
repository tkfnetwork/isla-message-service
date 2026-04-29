import { startOfDay } from 'date-fns';
import { DatabaseService, DatabaseServiceInterface } from './DatabaseService';
import { recordRowFactory } from '../../features/messages/_mocks/factories';
import { Container } from 'inversify';
import { TYPES } from '../../container/TYPES';

let container: Container;

beforeEach(() => {
  container = new Container();
  container
    .bind<DatabaseServiceInterface>(TYPES.DatabaseService)
    .to(DatabaseService);
});

describe('createRecord', () => {
  test('inserts a row and reports one change', () => {
    const row = recordRowFactory.build({
      dateOfBirth: startOfDay(new Date('1990-05-15')),
      raw: 'MSG|...',
    });

    const service = container.get<DatabaseServiceInterface>(
      TYPES.DatabaseService
    );

    const result = service.createRecord(row);

    expect(result.changes).toBe(1);
    expect(service.getRecords()).toEqual([
      expect.objectContaining({
        firstName: row.firstName,
        lastName: row.lastName,
        middleName: row.middleName,
        dateOfBirth: row.dateOfBirth,
        primaryCondition: row.primaryCondition,
        raw: row.raw,
      }),
    ]);
  });

  test('persists null for omitted optional fields', () => {
    const service = container.get<DatabaseServiceInterface>(
      TYPES.DatabaseService
    );

    service.createRecord({ raw: 'MSG|...' } as any);

    const [record] = service.getRecords();

    expect(record).toMatchObject({
      firstName: undefined,
      lastName: undefined,
      middleName: undefined,
      dateOfBirth: undefined,
      primaryCondition: undefined,
      raw: 'MSG|...',
    });
  });

  test('inserts independent rows on consecutive calls', () => {
    const service = container.get<DatabaseServiceInterface>(
      TYPES.DatabaseService
    );

    service.createRecord({ raw: 'first' } as any);
    service.createRecord({ raw: 'second' } as any);

    expect(service.getRecords()).toHaveLength(2);
  });
});
