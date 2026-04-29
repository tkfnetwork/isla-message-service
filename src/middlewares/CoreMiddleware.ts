import cors from 'cors';
import type { Handler } from 'express';
import { json, text } from 'express';
import helmet from 'helmet';

import type { MiddlewareInterface, MiddlewarePosition } from './types';

export class CoreMiddleware implements MiddlewareInterface {
  public position: MiddlewarePosition = 'before';

  public handler: Handler[] = [
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Needed for scalar to properly serve assets
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", 'cdn.jsdelivr.net', "'unsafe-inline'"],
          styleSrc: ["'self'", 'cdn.jsdelivr.net', "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'cdn.jsdelivr.net'],
        },
      },
    }),
    cors(),
    json(),
    text(),
  ];
}
