import * as Factory from 'factory.ts';
import { faker } from '@faker-js/faker';
import { PatientRecord } from '../../types';
import { format } from 'date-fns';
import { RecordRow } from '../../../../services/db/types';

export const recordRowFactory = Factory.Sync.makeFactory<RecordRow>({
  firstName: faker.person.firstName(),
  middleName: faker.person.middleName(),
  lastName: faker.person.lastName(),
  dateOfBirth: faker.date.past(),
  primaryCondition: faker.word.noun(),
  raw: '',
});
