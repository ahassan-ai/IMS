import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { correlationIdStore } from '../logger/correlation-id.store';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  private readonly HEADER = 'X-Correlation-Id';

  use(req: Request, res: Response, next: NextFunction): void {
    const correlationId = (req.get(this.HEADER) || uuidv4()).slice(0, 64);
    req.correlationId = correlationId;
    res.setHeader(this.HEADER, correlationId);
    correlationIdStore.run(correlationId, () => next());
  }
}
