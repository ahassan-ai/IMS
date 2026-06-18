import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MailService } from '../mail/mail.service';
import { UsersService } from '../users/users.service';
import { Notification } from './entities/notification.entity';
import { NotificationTemplate } from './entities/notification-template.entity';
import { CreateNotificationDto, SendNotificationDto, NotificationFilterDto } from './dto/notification.dto';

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
  ) {}

  async create(dto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepository.create(dto);
    return this.notificationRepository.save(notification);
  }

  async findByUser(userId: string, filter?: NotificationFilterDto) {
    const where: any = { userId };
    if (filter?.isRead !== undefined) where.isRead = filter.isRead;
    if (filter?.type) where.type = filter.type;
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = filter || {};
    const order: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.notificationRepository.findAndCount({
      where,
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async markAsRead(id: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({ where: { id } });
    if (!notification) throw new NotFoundException(`Notification ${id} not found`);
    notification.isRead = true;
    notification.readAt = new Date();
    return this.notificationRepository.save(notification);
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() },
    );
  }

  async send(dto: SendNotificationDto): Promise<Notification> {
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
    });

    const channel = dto.channel || 'in_app';
    if (channel !== 'in_app') {
      await this.sendExternal(dto.userId, finalTitle, finalMessage, channel, dto.sourceType, dto.sourceId);
    }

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
    } catch (error) {
      this.logger.warn(`Failed to send email to user ${userId}: ${error.message}`);
    }
  }
}
