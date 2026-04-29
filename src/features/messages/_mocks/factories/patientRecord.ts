import * as Factory from 'factory.ts';
import { faker } from '@faker-js/faker';
import { PatientRecord } from '../../types';
import { format, startOfDay } from 'date-fns';

export const patientRecordFactory = Factory.Sync.makeFactory<PatientRecord>({
  fullName: {
    firstName: faker.person.firstName(),
    middleName: faker.person.middleName(),
    lastName: faker.person.lastName(),
  },
  dateOfBirth: format(startOfDay(faker.date.past()), 'yyyy-MM-dd'),
  primaryCondition: faker.word.noun(),
});
