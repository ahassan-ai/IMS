import { Injectable, UnauthorizedException, Logger, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { User } from '../../users/entities/user.entity';

const cookieExtractor = (req: { cookies?: Record<string, string> }) => {
  if (req?.cookies) {
    return req.cookies.accessToken;
  }
  return null;
};

interface CachedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  departmentId?: string | null;
  siteId?: string | null;
  isActive: boolean;
  roles: string[];
  permissions: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);
  private readonly cacheTtl: number;

  constructor(
    configService: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        cookieExtractor,
      ]),
      ignoreExpiration: false,
      secretOrKey: (() => {
        const secret = configService.get<string>('JWT_SECRET');
        if (!secret) throw new Error('JWT_SECRET configuration is missing');
        return secret;
      })(),
    });
    this.cacheTtl = configService.get<number>('CACHE_TTL', 300);
  }

  async validate(payload: { sub: string }): Promise<CachedUser> {
    if (!payload.sub) {
      throw new UnauthorizedException();
    }

    const cacheKey = `user:${payload.sub}`;
    const cached = await this.cacheManager.get<CachedUser>(cacheKey);
    if (cached) return cached;

    const user = await this.userRepository.findOne({
      where: { id: payload.sub },
      relations: { roles: { permissions: true } },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    const result: CachedUser = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      departmentId: user.departmentId,
      siteId: user.siteId,
      isActive: user.isActive,
      roles: (user.roles || []).map(r => r.slug),
      permissions: (user.roles || []).flatMap(r =>
        (r.permissions || []).map(p => p.name)
      ),
    };

    await this.cacheManager.set(cacheKey, result, this.cacheTtl);
    return result;
  }
}
