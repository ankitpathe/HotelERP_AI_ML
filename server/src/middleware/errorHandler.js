export class AppError extends Error {
  constructor(message, statusCode = 400, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // Prisma known request errors (e.g. unique constraint, not found)
  if (err?.code === 'P2002') {
    return res.status(409).json({
      success: false,
      error: 'A record with the same unique identifier already exists',
      fields: err.meta?.target,
    });
  }
  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      error: 'Requested record was not found',
    });
  }

  console.error('[API Error]', err);
  return res.status(err?.statusCode || 500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err?.message || 'Internal server error',
  });
}
