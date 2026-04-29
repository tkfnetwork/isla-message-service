import { Router } from 'express';

import { container } from './container/container';
import { TYPES } from './container/TYPES';
import type { Controller } from './types';
import { logger } from './utils';

export const router = Router({ mergeParams: true });

[
  // Order is important here
  TYPES.MessagesController,
  TYPES.DocsController,
].forEach((id) => {
  const controller = container.get<Controller>(id);

  // Log paths when debugging
  logger.debug(controller.PATH);

  router.use(controller.PATH, controller.router);
});
