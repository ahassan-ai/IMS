import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TokenService } from './token.service';
import { ProfileService } from './profile.service';
import { SsoService } from './sso.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LdapStrategy } from './strategies/ldap.strategy';
import { AzureAdStrategy } from './strategies/azure-ad.strategy';
import { User } from '../users/entities/user.entity';
import { SystemSetting } from '../system-settings/entities/system-setting.entity';
import { SystemSettingsModule } from '../system-settings/system-settings.module';
import { DepartmentsModule } from '../departments/departments.module';
import { CsrfModule } from '../../common/csrf/csrf.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET'),
        signOptions: { expiresIn: config.get('JWT_EXPIRES_IN', '1d') },
      }),
    }),
    TypeOrmModule.forFeature([User, SystemSetting]),
    SystemSettingsModule,
    DepartmentsModule,
    CsrfModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokenService,
    ProfileService,
    SsoService,
    JwtStrategy,
    LdapStrategy,
    AzureAdStrategy,
  ],
  exports: [TokenService, ProfileService, JwtStrategy, PassportModule, JwtModule],
})
export class AuthModule {}
