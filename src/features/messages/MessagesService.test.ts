import { Container } from 'inversify';
import { TYPES } from '../../container/TYPES';
import { MessagesService, MessagesServiceInterface } from './MessagesService';
import {
  createMessage,
  messagesFactory,
  recordRowFactory,
} from './_mocks/factories';
import { formatRowToPatientRecord } from './utils';
import { format } from 'date-fns';

const dbGetRecordsMock = jest.fn();
const dbCreateRecordMock = jest.fn();

const container = new Container();

beforeAll(() => {
  // Stub services
  container.bind(TYPES.DatabaseService).to(
    class MockDatabaseService {
      getRecords = dbGetRecordsMock;
      createRecord = dbCreateRecordMock;
    }
  );

  container.bind(TYPES.MessagesService).to(MessagesService);
});

beforeEach(() => {
  jest.resetAllMocks();
});

test('getAll() returns formatted rows as records', () => {
  const rows = recordRowFactory.buildList(3);
  const service = container.get<MessagesServiceInterface>(
    TYPES.MessagesService
  );

  dbGetRecordsMock.mockReturnValue(rows);

  const result = service.getAll();

  expect(dbGetRecordsMock).toHaveBeenCalledTimes(1);
  expect(result).toHaveLength(3);
  expect(result[0]).toMatchObject({ fullName: expect.any(Object) });
});

describe('process()', () => {
  test('creates the row correctly', () => {
    const data = messagesFactory.build();
    const message = createMessage(data);
    const service = container.get<MessagesServiceInterface>(
      TYPES.MessagesService
    );

    dbCreateRecordMock.mockReturnValue({
      changes: 1,
    });

    dbCreateRecordMock.mockReturnValue({ changes: 1 });

    const result = service.process(message);

    const [lastName, firstName, middleName] =
      data.PRS.fullName?.split('^') ?? [];

    expect(dbCreateRecordMock).toHaveBeenCalledWith({
      firstName,
      lastName,
      middleName,
      dateOfBirth: data.PRS.dateOfBirth,
      primaryCondition: data.DET.primaryCondition,
      raw: message,
    });

    expect(result).toEqual({
      fullName: { lastName, firstName, middleName },
      dateOfBirth: data.PRS.dateOfBirth
        ? format(data.PRS.dateOfBirth, 'yyyy-MM-dd')
        : undefined,
      primaryCondition: data.DET.primaryCondition,
    });
  });

  test('throws a validation error when data is incorrect', () => {
    const data = messagesFactory.build({ PRS: { dateOfBirth: 'Invalid' } });
    const message = createMessage(data);
    const service = container.get<MessagesServiceInterface>(
      TYPES.MessagesService
    );

    expect(() => {
      service.process(message);
    }).toThrow('Invalid data in row');
  });

  test('throws a service error when row is not inserted', () => {
    const data = messagesFactory.build();
    const message = createMessage(data);
    const service = container.get<MessagesServiceInterface>(
      TYPES.MessagesService
    );

    dbCreateRecordMock.mockReturnValue({
      changes: 0,
    });

    expect(() => {
      service.process(message);
    }).toThrow('There was a problem saving the record');
  });
});
