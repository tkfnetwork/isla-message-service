import * as Factory from 'factory.ts';
import { MessageRowsByType, MessageTypeIdentifier } from '../../types';
import { faker } from '@faker-js/faker';
import { format, startOfDay } from 'date-fns';

export const messagesFactory = Factory.Sync.makeFactory<MessageRowsByType>({
  DET: {
    primaryCondition: faker.word.noun(),
  },
  PRS: {
    dateOfBirth: startOfDay(faker.date.past()),
    fullName: [
      faker.person.lastName(),
      faker.person.firstName(),
      faker.person.middleName(),
    ].join('^'),
  },
});

/**
 * Generates a mock message from the validation object
 *
 * @param data
 */
export const createMessage = (
  data: MessageRowsByType = messagesFactory.build()
) =>
  [
    [
      MessageTypeIdentifier.PRS,
      '',
      '',
      '',
      data.PRS.fullName,
      '',
      '',
      '',
      data.PRS.dateOfBirth
        ? data.PRS.dateOfBirth instanceof Date
          ? format(data.PRS.dateOfBirth, 'yyyyMMdd')
          : data.PRS.dateOfBirth
        : '',
    ].join('|'),
    [MessageTypeIdentifier.DET, '', '', '', data.DET.primaryCondition].join(
      '|'
    ),
  ].join('\n');
