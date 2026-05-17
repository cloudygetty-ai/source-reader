import { Request, Response } from 'express';
import { prisma } from '../core/storage';
import { connection as redisConnection } from '../core/queue';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  services: {
    database: ServiceStatus;
    redis: ServiceStatus;
    workers: ServiceStatus;
  };
}

interface ServiceStatus {
  status: 'up' | 'down';
  latency?: number;
  error?: string;
}

async function checkDatabase(): Promise<ServiceStatus> {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return {
      status: 'up',
      latency: Date.now() - start,
    };
  } catch (error: any) {
    return {
      status: 'down',
      error: error.message,
    };
  }
}

async function checkRedis(): Promise<ServiceStatus> {
  const start = Date.now();
  try {
    await redisConnection.ping();
    return {
      status: 'up',
      latency: Date.now() - start,
    };
  } catch (error: any) {
    return {
      status: 'down',
      error: error.message,
    };
  }
}

async function checkWorkers(): Promise<ServiceStatus> {
  try {
    // Simple check: can we connect to the queue?
    const queueClient = redisConnection;
    await queueClient.ping();
    return {
      status: 'up',
    };
  } catch (error: any) {
    return {
      status: 'down',
      error: error.message,
    };
  }
}

export async function healthCheck(req: Request, res: Response) {
  const [database, redis, workers] = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkWorkers(),
  ]);

  const allUp = [database, redis, workers].every((s) => s.status === 'up');
  const someDown = [database, redis, workers].some((s) => s.status === 'down');

  const health: HealthStatus = {
    status: allUp ? 'healthy' : someDown ? 'unhealthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      database,
      redis,
      workers,
    },
  };

  const statusCode = health.status === 'healthy' ? 200 : health.status === 'degraded' ? 200 : 503;

  res.status(statusCode).json(health);
}

export async function readinessCheck(req: Request, res: Response) {
  const [database, redis] = await Promise.all([checkDatabase(), checkRedis()]);

  const ready = database.status === 'up' && redis.status === 'up';

  res.status(ready ? 200 : 503).json({
    ready,
    services: { database, redis },
  });
}

export async function livenessCheck(req: Request, res: Response) {
  res.status(200).json({
    alive: true,
    timestamp: new Date().toISOString(),
  });
}
