export const TYPES = {
  // System
  MiddlewareHandler: Symbol.for('MiddlewareHandler'),

  // Database
  DatabaseService: Symbol.for('DatabaseService'),

  // Docs
  DocsController: Symbol.for('DocsController'),

  // Messages
  MessagesController: Symbol.for('MessagesController'),
  MessagesService: Symbol.for('MessagesService'),
} as const;
