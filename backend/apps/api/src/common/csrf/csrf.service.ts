import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class CsrfService {
  private readonly logger = new Logger(CsrfService.name);
  private readonly secret: string;

  constructor(private configService: ConfigService) {
    const secret = this.configService.get<string>('CSRF_SECRET');
    if (!secret || secret.length < 32) {
      throw new Error('CSRF_SECRET is required and must be at least 32 characters');
    }
    this.secret = secret;
  }

  generateToken(userId: string, sessionId: string): string {
    const payload = `${userId}:${sessionId}:${Date.now()}`;
    const hmac = crypto.createHmac('sha256', this.secret).update(payload).digest('hex');
    const combined = `${payload}:${hmac}`;
    return Buffer.from(combined).toString('base64url');
  }

  validateToken(token: string, userId: string, sessionId: string): boolean {
    if (!token || !userId || !sessionId) return false;
    try {
      const decoded = Buffer.from(token, 'base64url').toString('utf-8');
      const lastColon = decoded.lastIndexOf(':');
      if (lastColon === -1) return false;

      const hmac = decoded.slice(lastColon + 1);
      const payload = decoded.slice(0, lastColon);

      const expectedHmac = crypto.createHmac('sha256', this.secret).update(payload).digest('hex');
      if (hmac.length !== expectedHmac.length) return false;

      return crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(expectedHmac));
    } catch (err) {
      this.logger.warn(`CSRF validation failed: ${err instanceof Error ? err.message : 'unknown error'}`);
      return false;
    }
  }
}
