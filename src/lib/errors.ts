import { ReasonPhrases, StatusCodes } from 'http-status-codes';

export class StatusError extends Error {
  public constructor(
    public statusCode: StatusCodes,
    message?: unknown,
    public errors?: unknown
  ) {
    super(typeof message === 'string' ? message : undefined);
  }
}

export class NotFoundError extends StatusError {
  public constructor(
    message: string = ReasonPhrases.NOT_FOUND,
    errors?: unknown
  ) {
    super(StatusCodes.NOT_FOUND, message, errors);
  }
}

export class InternalServerError extends StatusError {
  public constructor(
    message: string = ReasonPhrases.INTERNAL_SERVER_ERROR,
    errors?: unknown
  ) {
    super(StatusCodes.INTERNAL_SERVER_ERROR, message, errors);
  }
}

export class BadRequestError extends StatusError {
  public constructor(
    message: string = ReasonPhrases.BAD_REQUEST,
    errors?: unknown
  ) {
    super(StatusCodes.BAD_REQUEST, message, errors);
  }
}

export class NotImplementedError extends StatusError {
  public constructor(
    message: string = ReasonPhrases.NOT_IMPLEMENTED,
    errors?: unknown
  ) {
    super(StatusCodes.NOT_IMPLEMENTED, message, errors);
  }
}

export class UnauthorizedError extends StatusError {
  public constructor(
    message: string = ReasonPhrases.UNAUTHORIZED,
    errors?: unknown
  ) {
    super(StatusCodes.UNAUTHORIZED, message, errors);
  }
}
