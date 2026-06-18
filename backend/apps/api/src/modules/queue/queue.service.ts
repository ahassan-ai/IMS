import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { NotificationJobData } from './notification.processor';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('notifications') private readonly notificationQueue: Queue,
  ) {}

  async addNotificationJob(data: NotificationJobData, delay?: number): Promise<void> {
    await this.notificationQueue.add('send', data, {
      delay,
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });
  }
}
