import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  ...(process.env.NODE_ENV === 'production'
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss',
            ignore: 'pid,hostname',
          },
        },
      }),
});

export interface LogContext {
  repositoryId?: string;
  fileId?: string;
  userId?: string;
  jobId?: string;
  duration?: number;
  error?: Error;
  [key: string]: any;
}

export function log(level: 'info' | 'warn' | 'error' | 'debug', message: string, context?: LogContext) {
  const ctx = context || {};
  
  if (ctx.error) {
    ctx.errorMessage = ctx.error.message;
    ctx.errorStack = ctx.error.stack;
    delete ctx.error;
  }

  logger[level](ctx, message);
}

export function logRequest(
  method: string,
  path: string,
  statusCode: number,
  duration: number,
  userId?: string
) {
  log('info', 'HTTP Request', {
    method,
    path,
    statusCode,
    duration,
    userId,
  });
}

export function logJobStart(jobId: string, jobType: string, data: any) {
  log('info', `Job started: ${jobType}`, {
    jobId,
    jobType,
    ...data,
  });
}

export function logJobComplete(jobId: string, jobType: string, duration: number, result?: any) {
  log('info', `Job completed: ${jobType}`, {
    jobId,
    jobType,
    duration,
    ...result,
  });
}

export function logJobFailed(jobId: string, jobType: string, error: Error) {
  log('error', `Job failed: ${jobType}`, {
    jobId,
    jobType,
    error,
  });
}

export default logger;
