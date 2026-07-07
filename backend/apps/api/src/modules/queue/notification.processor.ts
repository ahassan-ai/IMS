import { Processor, Process } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { MailService } from '../mail/mail.service';
import { UsersService } from '../users/users.service';
import { WhatsAppService } from '../whatsapp/whatsapp.service';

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
    private whatsappService: WhatsAppService,
  ) {}

  @Process('send')
  async handleSend(job: Job<NotificationJobData>): Promise<void> {
    const { userId, title, message, channel } = job.data;
    this.logger.log(`Processing notification job ${job.id} for user ${userId} via ${channel}`);

    try {
      const user = await this.usersService.findOne(userId);

      if (channel === 'email') {
        await this.mailService.sendTemplateMail(user.email, title, {
          title,
          message,
          sourceType: job.data.sourceType,
          sourceId: job.data.sourceId,
          recipientName: `${user.firstName} ${user.lastName}`.trim() || user.email,
        });
        this.logger.log(`Email notification sent to ${user.email}`);
      }

      if (channel === 'whatsapp') {
        const phone = user.phone;
        if (!phone) {
          this.logger.warn(`User ${userId} has no phone number for WhatsApp`);
          return;
        }
        const sent = await this.whatsappService.sendMessage(phone, `${title}\n\n${message}`);
        if (sent) {
          this.logger.log(`WhatsApp notification sent to ${phone}`);
        } else {
          this.logger.warn(`Failed to send WhatsApp notification to ${phone}`);
        }
      }
    } catch (error: any) {
      this.logger.error(`Failed to send ${channel} notification to user ${userId}: ${error.message}`);
      throw error;
    }
  }
}
