import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import { inject, injectable } from 'inversify';

import { TYPES } from '../../container/TYPES';
import type { Controller } from '../../types';
import type { MessagesServiceInterface } from './MessagesService';
import { validate } from '../../middlewares/requestValidation';
import z from 'zod';
import { StatusCodes } from 'http-status-codes';

export interface MessagesControllerInterface extends Controller {}

@injectable()
export class MessagesController implements MessagesControllerInterface {
  public router = Router({ mergeParams: true });
  public PATH = '/messages';

  public constructor(
    @inject(TYPES.MessagesService)
    private messagesService: MessagesServiceInterface
  ) {
    this.router.get('/', this.getRecords);
    this.router.post('/', validate({ body: z.string() }), this.postMessage);
  }

  /**
   * @openapi
   * /messages:
   *   get:
   *     operationId: getMessages
   *     summary:
   *     description:
   *     tags:
   *       - Messages
   *     responses:
   *       200:
   *         description: List of patient records
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/PatientRecord'
   *       500:
   *         description: Internal Server Error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   */
  private getRecords = async (
    _: unknown,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const records = this.messagesService.getAll();

      res.json(records);
    } catch (e) {
      next(e);
    }
  };

  /**
   * @openapi
   * /messages:
   *   post:
   *     operationId: postMessages
   *     summary:
   *     description:
   *     tags:
   *       - Messages
   *     requestBody:
   *       required: true
   *       content:
   *         text/plain:
   *           schema:
   *             type: string
   *     responses:
   *       200:
   *         description: Created patient record
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/PatientRecord'
   *       400:
   *         description: Bad request
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationErrorResponse'
   *       500:
   *         description: Internal Server Error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   */
  private postMessage = async (
    req: Request<unknown, string>,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const record = this.messagesService.process(req.body);

      res.status(StatusCodes.CREATED).json(record);
    } catch (e) {
      next(e);
    }
  };
}
