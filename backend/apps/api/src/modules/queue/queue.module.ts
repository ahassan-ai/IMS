import { Module, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { UsersModule } from '../users/users.module';
import { MailModule } from '../mail/mail.module';
import { NotificationProcessor } from './notification.processor';
import { QueueService } from './queue.service';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisUrl = configService.get<string>('REDIS_URL');
        if (!redisUrl) {
          Logger.warn('REDIS_URL not configured. Bull queues will use in-memory fallback.', 'QueueModule');
        }
        return {
          redis: redisUrl || undefined,
          defaultJobOptions: {
            removeOnComplete: 100,
            removeOnFail: 50,
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
          },
        } as any;
      },
    }),
    BullModule.registerQueue({ name: 'notifications' }),
    UsersModule,
    MailModule,
  ],
  providers: [NotificationProcessor, QueueService],
  exports: [BullModule, QueueService],
})
export class QueueModule {}
