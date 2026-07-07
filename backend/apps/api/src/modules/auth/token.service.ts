import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { User } from '../users/entities/user.entity';

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  departmentId?: string;
  siteId?: string;
  isActive: boolean;
  roles: Array<{
    id: string;
    name: string;
    slug: string;
    description?: string;
    isSystem: boolean;
    permissions: Array<{
      id: string;
      name: string;
      slug: string;
      module: string;
      action: string;
    }>;
  }>;
  permissions: Array<{
    id: string;
    name: string;
    slug: string;
    module: string;
    action: string;
  }>;
}

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  generateTokens(user: User) {
    const payload = { sub: user.id };
    const accessExpiresIn = this.configService.get<string>('JWT_EXPIRES_IN', '1d');
    const refreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d');
    return {
      accessToken: this.jwtService.sign(payload, { expiresIn: accessExpiresIn } as jwt.SignOptions),
      refreshToken: this.jwtService.sign({ sub: user.id }, { expiresIn: refreshExpiresIn } as jwt.SignOptions),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        departmentId: user.departmentId,
        siteId: user.siteId,
        isActive: user.isActive,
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

  async refreshToken(refreshTokenStr: string) {
    try {
      const payload = this.jwtService.verify<{ sub: string }>(refreshTokenStr);
      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
        relations: { roles: { permissions: true } },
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
}
