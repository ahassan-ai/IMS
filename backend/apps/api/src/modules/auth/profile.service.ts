import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { UpdateProfileDto } from './dto/login.dto';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getProfile(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { roles: { permissions: true }, department: true, site: true },
    });
    if (!user) throw new UnauthorizedException('User not found');
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      jobTitle: user.jobTitle,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      departmentId: user.departmentId,
      department: user.department ? { id: user.department.id, name: user.department.name, code: user.department.code } : null,
      siteId: user.siteId,
      site: user.site ? { id: user.site.id, name: user.site.name, code: user.site.code } : null,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      emailNotifications: user.emailNotifications,
      smsNotifications: user.smsNotifications,
      whatsappNotifications: user.whatsappNotifications,
      auditReminders: user.auditReminders,
      ncrAlerts: user.ncrAlerts,
      capaUpdates: user.capaUpdates,
      documentApprovals: user.documentApprovals,
      roles: (user.roles || []).map(r => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        isSystem: r.isSystem,
      })),
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found');

    const updates: Record<string, unknown> = {};
    if (dto.firstName !== undefined) updates.firstName = dto.firstName;
    if (dto.lastName !== undefined) updates.lastName = dto.lastName;
    if (dto.jobTitle !== undefined) updates.jobTitle = dto.jobTitle;
    if (dto.phone !== undefined) updates.phone = dto.phone;
    if (dto.avatarUrl !== undefined) updates.avatarUrl = dto.avatarUrl;
    if (dto.emailNotifications !== undefined) updates.emailNotifications = dto.emailNotifications;
    if (dto.smsNotifications !== undefined) updates.smsNotifications = dto.smsNotifications;
    if (dto.whatsappNotifications !== undefined) updates.whatsappNotifications = dto.whatsappNotifications;
    if (dto.auditReminders !== undefined) updates.auditReminders = dto.auditReminders;
    if (dto.ncrAlerts !== undefined) updates.ncrAlerts = dto.ncrAlerts;
    if (dto.capaUpdates !== undefined) updates.capaUpdates = dto.capaUpdates;
    if (dto.documentApprovals !== undefined) updates.documentApprovals = dto.documentApprovals;

    if (Object.keys(updates).length > 0) {
      const setClauses = Object.keys(updates).map((k, i) => `"${k}" = $${i + 1}`);
      const values = Object.values(updates);
      await this.userRepository.query(
        `UPDATE users SET ${setClauses.join(', ')} WHERE id = $${values.length + 1}`,
        [...values, userId],
      );
    }

    if (dto.password) {
      const hash = await bcrypt.hash(dto.password, 12);
      await this.userRepository.query('UPDATE users SET "passwordHash" = $1 WHERE id = $2', [hash, userId]);
    }

    return this.getProfile(userId);
  }
}
