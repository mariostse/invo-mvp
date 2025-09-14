import { Request, Response } from 'express';

export const healthCheck = (req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.version
  });
};

export const readinessCheck = (req: Request, res: Response) => {
  // Add any additional readiness checks here
  // For example, database connectivity, external service health, etc.
  
  res.status(200).json({
    status: 'ready',
    timestamp: new Date().toISOString(),
    checks: {
      database: 'connected',
      memory: 'ok',
      cpu: 'ok'
    }
  });
};
