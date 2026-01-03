declare namespace Express {
  // Augment Express Request to include correlationId we attach in middleware
  interface Request {
    correlationId?: string;
  }
}
