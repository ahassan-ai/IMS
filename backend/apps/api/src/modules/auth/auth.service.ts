import { Injectable, UnauthorizedException, ConflictException, Logger, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { User } from '../users/entities/user.entity';
import { LoginDto, RegisterDto, UpdateProfileDto } from './dto/login.dto';
import { SystemSettingsService } from '../system-settings/system-settings.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    @Inject(forwardRef(() => SystemSettingsService))
    private settingsService: SystemSettingsService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { email: dto.email },
      relations: ['roles', 'roles.permissions'],
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const diffMs = new Date(user.lockedUntil).getTime() - Date.now();
      const minutes = Math.ceil(diffMs / 60000);
      throw new UnauthorizedException(`Account is locked. Try again in ${minutes} minute(s)`);
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!passwordValid) {
      const maxAttempts = await this.settingsService.getNumberValue('max_login_attempts').catch(() => 5);
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= maxAttempts) {
        const lockMinutes = 15;
        user.lockedUntil = new Date(Date.now() + lockMinutes * 60 * 1000);
        user.loginAttempts = 0;
        await this.userRepository.save(user);
        throw new UnauthorizedException(`Account locked due to ${maxAttempts} failed attempts. Try again in ${lockMinutes} minutes`);
      }
      await this.userRepository.save(user);
      const remaining = maxAttempts - user.loginAttempts;
      throw new UnauthorizedException(`Invalid credentials. ${remaining} attempt(s) remaining`);
    }

    user.loginAttempts = 0;
    user.lockedUntil = null;
    user.lastLogin = new Date();
    await this.userRepository.save(user);

    return this.generateTokens(user);
  }

  async register(dto: RegisterDto) {
    const existing = await this.userRepository.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already registered');
    const user = this.userRepository.create({
      email: dto.email,
      passwordHash: await bcrypt.hash(dto.password, 12),
      firstName: dto.firstName,
      lastName: dto.lastName,
    });
    await this.userRepository.save(user);
    const userWithRoles = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['roles', 'roles.permissions'],
    });
    return this.generateTokens(userWithRoles!);
  }

  private readonly logger = new Logger(AuthService.name);

  async refreshToken(refreshTokenStr: string) {
    try {
      const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
      if (!refreshSecret) {
        throw new UnauthorizedException('Refresh token secret not configured');
      }
      const payload = jwt.verify(refreshTokenStr, refreshSecret) as any;
      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
        relations: ['roles', 'roles.permissions'],
      });
      if (!user?.isActive) throw new UnauthorizedException('Account is inactive');
      return this.generateTokens(user);
    } catch (err) {
      if (err instanceof UnauthorizedException) throw err;
      const message = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Token refresh failed: ${message}`);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getProfile(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles', 'roles.permissions', 'department', 'site'],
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

    const updates: Record<string, any> = {};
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

    const updated = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles', 'roles.permissions', 'department', 'site'],
    });

    return {
      id: updated!.id,
      email: updated!.email,
      firstName: updated!.firstName,
      lastName: updated!.lastName,
      jobTitle: updated!.jobTitle,
      phone: updated!.phone,
      avatarUrl: updated!.avatarUrl,
      departmentId: updated!.departmentId,
      department: updated!.department ? { id: updated!.department.id, name: updated!.department.name, code: updated!.department.code } : null,
      siteId: updated!.siteId,
      site: updated!.site ? { id: updated!.site.id, name: updated!.site.name, code: updated!.site.code } : null,
      isActive: updated!.isActive,
      lastLogin: updated!.lastLogin,
      createdAt: updated!.createdAt,
      updatedAt: updated!.updatedAt,
      emailNotifications: updated!.emailNotifications,
      smsNotifications: updated!.smsNotifications,
      whatsappNotifications: updated!.whatsappNotifications,
      auditReminders: updated!.auditReminders,
      ncrAlerts: updated!.ncrAlerts,
      capaUpdates: updated!.capaUpdates,
      documentApprovals: updated!.documentApprovals,
      roles: (updated!.roles || []).map(r => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        isSystem: r.isSystem,
      })),
    };
  }

  private generateTokens(user: User) {
    const roles = (user.roles || []).map(r => r.slug);
    const permissions = (user.roles || []).flatMap(r =>
      (r.permissions || []).map(p => p.slug)
    );
    const payload = {
      sub: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roles,
      permissions,
      departmentId: user.departmentId,
      siteId: user.siteId,
      isActive: user.isActive,
    };
    const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET or JWT_SECRET must be configured');
    }
    const accessExpiresIn = process.env.JWT_EXPIRES_IN || '1d';
    const refreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
    return {
      accessToken: this.jwtService.sign(payload, { expiresIn: accessExpiresIn as any }),
      refreshToken: jwt.sign(payload, refreshSecret, { expiresIn: refreshExpiresIn as any }),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: (user.roles || []).map(r => ({
          id: r.id,
          name: r.name,
          slug: r.slug,
          description: r.description,
          isSystem: r.isSystem,
          permissions: (r.permissions || []).map(p => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            module: p.module,
            action: p.action,
          })),
        })),
        permissions: (user.roles || []).flatMap(r =>
          (r.permissions || []).map(p => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            module: p.module,
            action: p.action,
          }))
        ),
      },
    };
  }
}
