import request from 'supertest';
import { start } from '../../app';
import { patientRecordFactory } from './_mocks/factories';
import { createMessage } from './_mocks/factories/message';
import { StatusCodes } from 'http-status-codes';

test('/messages creates and returns the correct data', async () => {
  const expected = patientRecordFactory.build();

  const message = createMessage({
    PRS: {
      dateOfBirth: expected.dateOfBirth
        ? new Date(expected.dateOfBirth)
        : undefined,
      fullName: [
        expected.fullName.lastName,
        expected.fullName.firstName,
        expected.fullName.middleName,
      ]
        .filter((v) => !!v)
        .join('^'),
    },
    DET: { primaryCondition: expected.primaryCondition },
  });

  const app = await start(false);

  // Test incorrect payload
  await request(app).post('/messages').send({}).expect(StatusCodes.BAD_REQUEST);

  // Test correct payload type with missing data
  await request(app)
    .post('/messages')
    .send('sss')
    .type('text/plain')
    .expect(StatusCodes.BAD_REQUEST)
    .expect((res) => res.body.error === 'Invalid data in row');

  // Test correct payload
  const postResult = await request(app)
    .post('/messages')
    .send(message)
    .type('text/plain')
    .expect(StatusCodes.CREATED);
  expect(JSON.parse(postResult.text)).toEqual(expected);

  // Test data is returned in correct format from db
  const getResult = await request(app).get('/messages').expect(StatusCodes.OK);
  expect(JSON.parse(getResult.text)).toEqual([expected]);
});
