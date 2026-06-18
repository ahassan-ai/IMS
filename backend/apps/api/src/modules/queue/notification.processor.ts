import { Processor, Process } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { MailService } from '../mail/mail.service';
import { UsersService } from '../users/users.service';

export interface NotificationJobData {
  userId: string;
  title: string;
  message: string;
  channel: 'email' | 'sms' | 'whatsapp' | 'in_app';
  sourceType?: string;
  sourceId?: string;
}

@Processor('notifications')
export class NotificationProcessor {
  private readonly logger = new Logger(NotificationProcessor.name);

  constructor(
    private mailService: MailService,
    private usersService: UsersService,
  ) {}

  @Process('send')
  async handleSend(job: Job<NotificationJobData>): Promise<void> {
    const { userId, title, message, channel } = job.data;
    this.logger.log(`Processing notification job ${job.id} for user ${userId} via ${channel}`);

    if (channel === 'email') {
      try {
        const user = await this.usersService.findOne(userId);
        await this.mailService.sendTemplateMail(user.email, title, {
          title,
          message,
          sourceType: job.data.sourceType,
          sourceId: job.data.sourceId,
          recipientName: `${user.firstName} ${user.lastName}`.trim() || user.email,
        });
        this.logger.log(`Email notification sent to ${user.email}`);
      } catch (error) {
        this.logger.error(`Failed to send email notification: ${error.message}`);
        throw error;
      }
    }
  }
}
