import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { ActivityLogModule } from '../activity-log/activity-log.module';
import { MailModule } from '../mail/mail.module';
import { WhatsAppModule } from '../whatsapp/whatsapp.module';

@Module({
  imports: [NotificationsModule, ActivityLogModule, MailModule, WhatsAppModule],
  exports: [NotificationsModule, ActivityLogModule, MailModule, WhatsAppModule],
})
export class NotificationDomainModule {}
