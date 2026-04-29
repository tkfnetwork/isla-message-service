import 'reflect-metadata';

import express from 'express';

import { API_PORT } from './config';
import { container } from './container/container';
import { TYPES } from './container/TYPES';
import type { MiddlewareHandlerInterface } from './middlewares';
import { router } from './router';
import { logger } from './utils';

export const start = async (listen = true) => {
  const app = express();

  const { before, after } = container.get<MiddlewareHandlerInterface>(
    TYPES.MiddlewareHandler
  );

  app.use(...before);
  app.use(router);
  app.use(...after);

  if (listen) {
    app.listen(API_PORT, () => {
      logger.info(`🔌 Isla Message Service running on port ${API_PORT}`);
    });
  }

  return app;
};
