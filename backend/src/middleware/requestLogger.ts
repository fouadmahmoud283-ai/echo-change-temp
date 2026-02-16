import morgan from 'morgan';

export const requestLogger = morgan(
  process.env.NODE_ENV === 'production'
    ? 'combined'
    : ':method :url :status :response-time ms'
);
