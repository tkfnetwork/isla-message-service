import { Container } from 'inversify';

import type { DocsControllerInterface } from '../features';
import { DocsController } from '../features';
import type { MiddlewareHandlerInterface } from '../middlewares';
import { MiddlewareHandler } from '../middlewares';
import { TYPES } from './TYPES';

export const container = new Container();

// System
container
  .bind<MiddlewareHandlerInterface>(TYPES.MiddlewareHandler)
  .to(MiddlewareHandler)
  .inSingletonScope();

// Database

// Features

//// Docs
container
  .bind<DocsControllerInterface>(TYPES.DocsController)
  .to(DocsController);
