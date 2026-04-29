import { Container } from 'inversify';

import type { DocsControllerInterface } from '../features';
import { DocsController } from '../features';
import type { MiddlewareHandlerInterface } from '../middlewares';
import { MiddlewareHandler } from '../middlewares';
import { TYPES } from './TYPES';
import type { DatabaseServiceInterface } from '../services';
import { DatabaseService } from '../services';
import type {
  MessagesControllerInterface,
  MessagesServiceInterface,
} from '../features/messages';
import { MessagesController, MessagesService } from '../features/messages';

export const container = new Container();

// System
container
  .bind<MiddlewareHandlerInterface>(TYPES.MiddlewareHandler)
  .to(MiddlewareHandler)
  .inSingletonScope();

// Database
container
  .bind<DatabaseServiceInterface>(TYPES.DatabaseService)
  .to(DatabaseService)
  .inSingletonScope();

// Features
container
  .bind<MessagesServiceInterface>(TYPES.MessagesService)
  .to(MessagesService);
container
  .bind<MessagesControllerInterface>(TYPES.MessagesController)
  .to(MessagesController);

//// Docs
container
  .bind<DocsControllerInterface>(TYPES.DocsController)
  .to(DocsController);
