import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

export interface DomainEvent {
  name: string;
  payload: Record<string, unknown>;
  timestamp: Date;
  correlationId?: string;
}

@Injectable()
export class EventEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  emit(event: string, payload: Record<string, unknown>): void {
    const domainEvent: DomainEvent = {
      name: event,
      payload,
      timestamp: new Date(),
    };
    this.eventEmitter.emit(event, domainEvent);
  }

  async emitAsync(event: string, payload: Record<string, unknown>): Promise<void> {
    const domainEvent: DomainEvent = {
      name: event,
      payload,
      timestamp: new Date(),
    };
    await this.eventEmitter.emitAsync(event, domainEvent);
  }

  on(event: string, listener: (...args: any[]) => void): void {
    this.eventEmitter.on(event, listener);
  }

  off(event: string, listener: (...args: any[]) => void): void {
    this.eventEmitter.off(event, listener);
  }
}
