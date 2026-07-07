import { Injectable, UnauthorizedException, ConflictException, Logger, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { User } from '../users/entities/user.entity';
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto } from './dto/login.dto';
import { SystemSettingsService } from '../system-settings/system-settings.service';
import { TokenService } from './token.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private tokenService: TokenService,
    private settingsService: SystemSettingsService,
    private jwtService: JwtService,
    private dataSource: DataSource,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .leftJoinAndSelect('user.roles', 'role', 'role."deletedAt" IS NULL')
      .leftJoinAndSelect('role.permissions', 'permission')
      .where('user.email = :email', { email: dto.email })
      .getOne();
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new UnauthorizedException('Account is inactive');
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
    return this.tokenService.generateTokens(user);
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
    const userWithRoles = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role', 'role."deletedAt" IS NULL')
      .leftJoinAndSelect('role.permissions', 'permission')
      .where('user.id = :id', { id: user.id })
      .getOne();
    if (!userWithRoles) throw new UnauthorizedException('Registration failed');
    return this.tokenService.generateTokens(userWithRoles);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userRepository.findOne({ where: { email: dto.email } });
    if (!user) return { message: 'If the email exists, a reset link has been sent' };

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = await bcrypt.hash(resetToken, 10);

    user.resetTokenHash = resetTokenHash;
    user.resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await this.userRepository.save(user);

    this.logger.log(`Password reset requested for ${dto.email}`);
    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const users = await this.userRepository
      .createQueryBuilder('user')
      .where('user."resetTokenExpiresAt" >= :now', { now: new Date() })
      .andWhere('user."resetTokenHash" IS NOT NULL')
      .getMany();

    if (!users.length) throw new BadRequestException('Invalid or expired reset token');

    let matchedUser: User | null = null;
    for (const u of users) {
      if (u.resetTokenHash && await bcrypt.compare(dto.token, u.resetTokenHash)) {
        matchedUser = u;
        break;
      }
    }

    if (!matchedUser) throw new BadRequestException('Invalid or expired reset token');

    matchedUser.passwordHash = await bcrypt.hash(dto.password, 12);
    matchedUser.loginAttempts = 0;
    matchedUser.lockedUntil = null;
    matchedUser.resetTokenHash = null;
    matchedUser.resetTokenExpiresAt = null;
    await this.userRepository.save(matchedUser);

    return { message: 'Password has been reset successfully' };
  }
}
