import { ReasonPhrases, StatusCodes } from 'http-status-codes';
import {
  BadRequestError,
  InternalServerError,
  NotFoundError,
  NotImplementedError,
  StatusError,
  UnauthorizedError,
} from './errors';

describe('StatusError', () => {
  test('captures status code, message and errors', () => {
    const err = new StatusError(
      StatusCodes.IM_A_TEAPOT,
      ReasonPhrases.IM_A_TEAPOT,
      { extra: 'info' }
    );

    expect(err).toBeInstanceOf(Error);
    expect(err.statusCode).toBe(StatusCodes.IM_A_TEAPOT);
    expect(err.message).toBe(ReasonPhrases.IM_A_TEAPOT);
    expect(err.errors).toEqual({ extra: 'info' });
  });

  test('omits message when not a string', () => {
    const err = new StatusError(500, { not: 'a string' });

    expect(err.message).toBe('');
  });
});

describe('subclass error defaults', () => {
  test.each`
    given                    | ErrorClass             | statusCode                           | defaultMessage
    ${'NotFoundError'}       | ${NotFoundError}       | ${StatusCodes.NOT_FOUND}             | ${ReasonPhrases.NOT_FOUND}
    ${'InternalServerError'} | ${InternalServerError} | ${StatusCodes.INTERNAL_SERVER_ERROR} | ${ReasonPhrases.INTERNAL_SERVER_ERROR}
    ${'BadRequestError'}     | ${BadRequestError}     | ${StatusCodes.BAD_REQUEST}           | ${ReasonPhrases.BAD_REQUEST}
    ${'NotImplementedError'} | ${NotImplementedError} | ${StatusCodes.NOT_IMPLEMENTED}       | ${ReasonPhrases.NOT_IMPLEMENTED}
    ${'UnauthorizedError'}   | ${UnauthorizedError}   | ${StatusCodes.UNAUTHORIZED}          | ${ReasonPhrases.UNAUTHORIZED}
  `(
    '$given uses defaults when constructed without arguments',
    ({ ErrorClass, statusCode, defaultMessage }) => {
      const err = new ErrorClass();

      expect(err).toBeInstanceOf(StatusError);
      expect(err.statusCode).toBe(statusCode);
      expect(err.message).toBe(defaultMessage);
      expect(err.errors).toBeUndefined();
    }
  );

  test.each`
    given                    | ErrorClass
    ${'NotFoundError'}       | ${NotFoundError}
    ${'InternalServerError'} | ${InternalServerError}
    ${'BadRequestError'}     | ${BadRequestError}
    ${'NotImplementedError'} | ${NotImplementedError}
    ${'UnauthorizedError'}   | ${UnauthorizedError}
  `('$given accepts a custom message and errors', ({ ErrorClass }) => {
    const err = new ErrorClass('something went wrong', { detail: 'thing' });

    expect(err.message).toBe('something went wrong');
    expect(err.errors).toEqual({ detail: 'thing' });
  });
});
