import { Request, Response, NextFunction } from 'express';
import { RateLimiterMemory, RateLimiterRes } from 'rate-limiter-flexible';

const rateLimiters = new Map<string, RateLimiterMemory>();

interface RateLimitConfig {
  points: number;
  duration: number;
  blockDuration?: number;
}

const configs: Record<string, RateLimitConfig> = {
  clone: {
    points: 5,
    duration: 3600, // 5 repos per hour
    blockDuration: 3600,
  },
  search: {
    points: 100,
    duration: 60, // 100 searches per minute
  },
  api: {
    points: 1000,
    duration: 60, // 1000 requests per minute
  },
};

function getRateLimiter(key: string): RateLimiterMemory {
  if (!rateLimiters.has(key)) {
    const config = configs[key] || configs.api;
    rateLimiters.set(
      key,
      new RateLimiterMemory({
        points: config.points,
        duration: config.duration,
        blockDuration: config.blockDuration,
      })
    );
  }
  return rateLimiters.get(key)!;
}

export function rateLimit(limitKey: string = 'api') {
  return async (req: Request, res: Response, next: NextFunction) => {
    const limiter = getRateLimiter(limitKey);
    const identifier = req.ip || 'unknown';

    try {
      await limiter.consume(identifier);
      next();
    } catch (rateLimiterRes) {
      const resetTime = new Date(Date.now() + (rateLimiterRes as RateLimiterRes).msBeforeNext);
      
      res.set({
        'Retry-After': String(Math.ceil((rateLimiterRes as RateLimiterRes).msBeforeNext / 1000)),
        'X-RateLimit-Limit': String(configs[limitKey].points),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': resetTime.toISOString(),
      });

      res.status(429).json({
        error: 'Too many requests',
        retryAfter: Math.ceil((rateLimiterRes as RateLimiterRes).msBeforeNext / 1000),
      });
    }
  };
}
