import { start } from './app';
import { logger } from './utils';

start().catch((err) => {
  logger.error(err);
  logger.error('💥 Isla Message Service crashed');
});
