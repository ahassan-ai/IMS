import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { MailService } from '../mail/mail.service';
import { UsersService } from '../users/users.service';
import { WhatsAppService } from '../whatsapp/whatsapp.service';
import { Notification } from './entities/notification.entity';
import { NotificationTemplate } from './entities/notification-template.entity';
import { CreateNotificationDto, SendNotificationDto, NotificationFilterDto } from './dto/notification.dto';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(NotificationTemplate)
    private templateRepository: Repository<NotificationTemplate>,
    private mailService: MailService,
    private usersService: UsersService,
    private whatsappService: WhatsAppService,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateNotificationDto, userId?: string): Promise<Notification> {
    const notification = this.notificationRepository.create(dto);
    const saved = await this.notificationRepository.save(notification);
    await this.auditTrailService.log({
      entityType: 'notification',
      entityId: saved.id,
      action: 'notification.created',
      userId,
    });
    return saved;
  }

  async findByUser(userId: string, filter?: NotificationFilterDto) {
    const where: Record<string, unknown> = { userId };
    if (filter?.isRead !== undefined) where.isRead = filter.isRead;
    if (filter?.type) where.type = filter.type;
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = filter || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.notificationRepository.findAndCount({
      where,
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async markAsRead(id: string, userId?: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({ where: { id } });
    if (!notification) throw new NotFoundException(`Notification ${id} not found`);
    if (notification.isRead) return notification;
    notification.isRead = true;
    notification.readAt = new Date();
    const saved = await this.notificationRepository.save(notification);
    await this.auditTrailService.log({
      entityType: 'notification',
      entityId: id,
      action: 'notification.read',
      userId,
    });
    return saved;
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.count({
      where: { userId, isRead: false },
    });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() },
    );
    await this.auditTrailService.log({
      entityType: 'notification',
      entityId: userId,
      action: 'notification.read_all',
      userId,
    });
  }

  async send(dto: SendNotificationDto, userId?: string): Promise<Notification> {
    let finalMessage = dto.message;
    let finalTitle = dto.title;

    if (dto.templateName) {
      const template = await this.templateRepository.findOne({
        where: { name: dto.templateName },
      });
      if (template) {
        finalTitle = template.subjectTemplate.replace(/\{\{title\}\}/g, dto.title);
        finalMessage = template.bodyTemplate
          .replace(/\{\{message\}\}/g, dto.message)
          .replace(/\{\{title\}\}/g, dto.title);
      }
    }

    const notification = await this.create({
      userId: dto.userId,
      title: finalTitle,
      message: finalMessage,
      type: dto.type,
      sourceType: dto.sourceType,
      sourceId: dto.sourceId,
    }, userId);

    const channel = dto.channel || 'in_app';
    if (channel !== 'in_app') {
      await this.sendExternal(dto.userId, finalTitle, finalMessage, channel, dto.sourceType, dto.sourceId);
    }

    await this.auditTrailService.log({
      entityType: 'notification',
      entityId: notification.id,
      action: 'notification.sent',
      userId,
    });

    return notification;
  }

  private async sendExternal(
    userId: string,
    title: string,
    message: string,
    channel: string,
    sourceType?: string,
    sourceId?: string,
  ): Promise<void> {
    this.logger.log(`Sending ${channel} notification to user ${userId}: ${title}`);
    if (channel === 'email') {
      await this.sendEmail(userId, title, message, sourceType, sourceId);
    }
    if (channel === 'whatsapp') {
      await this.sendWhatsApp(userId, title, message);
    }
  }

  private async sendWhatsApp(userId: string, title: string, message: string): Promise<void> {
    try {
      const user = await this.usersService.findOne(userId);
      if (!user.phone) {
        this.logger.warn(`User ${userId} has no phone number for WhatsApp`);
        return;
      }
      await this.whatsappService.sendMessage(user.phone, `${title}\n\n${message}`);
    } catch (error: any) {
      this.logger.warn(`Failed to send WhatsApp to user ${userId}: ${error.message}`);
    }
  }

  private async sendEmail(
    userId: string,
    title: string,
    message: string,
    sourceType?: string,
    sourceId?: string,
  ): Promise<void> {
    try {
      const user = await this.usersService.findOne(userId);
      await this.mailService.sendTemplateMail(user.email, title, {
        title,
        message,
        sourceType,
        sourceId,
        recipientName: `${user.firstName} ${user.lastName}`.trim() || user.email,
      });
    } catch (error: any) {
      this.logger.warn(`Failed to send email to user ${userId}: ${error.message}`);
    }
  }
}
