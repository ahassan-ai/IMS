import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import * as crypto from 'crypto';
import axios from 'axios';
import { JwksClient } from 'jwks-rsa';
import { User } from '../users/entities/user.entity';
import { SystemSetting } from '../system-settings/entities/system-setting.entity';
import { DepartmentsService } from '../departments/departments.service';
import { TokenService } from './token.service';

@Injectable()
export class SsoService {
  private readonly logger = new Logger(SsoService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(SystemSetting)
    private systemSettingRepository: Repository<SystemSetting>,
    private tokenService: TokenService,
    private departmentsService: DepartmentsService,
    private configService: ConfigService,
  ) {}

  async ssoLdapLogin(ldapUser: any) {
    let user = await this.userRepository.findOne({
      where: { email: ldapUser.email },
      relations: { roles: { permissions: true } },
    });

    if (!user) {
      const nameParts = (ldapUser.displayName || ldapUser.firstName || 'User').split(' ');
      let departmentId: string | null = null;
      if (ldapUser.department) {
        const dept = await this.departmentsService.findByName(ldapUser.department).catch(() => null);
        if (dept) departmentId = dept.id;
      }

      user = this.userRepository.create({
        email: ldapUser.email,
        firstName: nameParts[0] || ldapUser.firstName || 'User',
        lastName: nameParts.slice(1).join(' ') || ldapUser.lastName || ldapUser.displayName || '',
        passwordHash: await bcrypt.hash(crypto.randomUUID(), 12),
        isActive: true,
        jobTitle: ldapUser.title || '',
        phone: ldapUser.phone || '',
        departmentId,
      });
      await this.userRepository.save(user);

      user = await this.userRepository.findOne({
        where: { id: user.id },
        relations: { roles: { permissions: true } },
      })!;
    }

    if (!user!.isActive) throw new UnauthorizedException('Account is inactive');

    user!.lastLogin = new Date();
    await this.userRepository.save(user!);
    return this.tokenService.generateTokens(user!);
  }

  async ssoAzureAdLogin(code: string) {
    const tenantId = this.configService.get<string>('AZURE_AD_TENANT_ID', 'common');
    const clientId = this.configService.get<string>('AZURE_AD_CLIENT_ID', '');
    const clientSecret = this.configService.get<string>('AZURE_AD_CLIENT_SECRET', '');
    const redirectUri = this.configService.get<string>('AZURE_AD_CALLBACK_URL', 'http://localhost:3000/api/v1/auth/sso/azure/callback');

    if (!clientId || !clientSecret) {
      throw new UnauthorizedException('Azure AD not configured');
    }

    try {
      const tokenResponse = await axios.post(
        `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
        new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
      );

      const idToken = tokenResponse.data.id_token;
      if (!idToken) throw new UnauthorizedException('No id_token in Azure AD response');

      const decoded = await this.verifyAzureToken(idToken, tenantId, clientId);
      const email = (decoded.preferred_username || decoded.upn || decoded.email || '').toLowerCase();
      if (!email) throw new UnauthorizedException('No email in Azure AD token');

      let user = await this.userRepository.findOne({
        where: { email },
        relations: { roles: { permissions: true } },
      });

      if (!user) {
        user = this.userRepository.create({
          email,
          firstName: decoded.given_name || 'User',
          lastName: decoded.family_name || '',
          passwordHash: await bcrypt.hash(crypto.randomUUID(), 12),
          isActive: true,
        });
        await this.userRepository.save(user);
        user = await this.userRepository.findOne({
          where: { id: user.id },
          relations: { roles: { permissions: true } },
        })!;
      }

      if (!user!.isActive) throw new UnauthorizedException('Account is inactive');

      user!.lastLogin = new Date();
      await this.userRepository.save(user!);
      return this.tokenService.generateTokens(user!);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? (err as any).response?.data || err.message : String(err);
      this.logger.error('Azure AD login failed', errorMessage);
      throw new UnauthorizedException('Azure AD authentication failed');
    }
  }

  private async verifyAzureToken(idToken: string, tenantId: string, clientId: string): Promise<any> {
    const jwksClient = new JwksClient({
      jwksUri: `https://login.microsoftonline.com/${tenantId}/discovery/v2.0/keys`,
      cache: true,
      cacheMaxAge: 3600000,
    });

    const decodedHeader = jwt.decode(idToken, { complete: true }) as { header: { kid: string }; payload: any } | null;
    if (!decodedHeader?.header?.kid) throw new UnauthorizedException('Invalid token header');

    const signingKey = await jwksClient.getSigningKey(decodedHeader.header.kid);
    const publicKey = signingKey.getPublicKey();

    return jwt.verify(idToken, publicKey, {
      algorithms: ['RS256'],
      issuer: `https://login.microsoftonline.com/${tenantId}/v2.0`,
      audience: clientId,
    });
  }

  private async getSsoSetting(key: string): Promise<string> {
    const setting = await this.systemSettingRepository.findOne({ where: { key: `sso_${key}` } });
    if (setting?.value) return setting.value;
    const envKey = key.toUpperCase().replace(/\./g, '_');
    return this.configService.get<string>(envKey, '');
  }

  private async setSsoSetting(key: string, value: string): Promise<void> {
    const dbKey = `sso_${key}`;
    let setting = await this.systemSettingRepository.findOne({ where: { key: dbKey } });
    if (setting) {
      setting.value = value;
    } else {
      setting = this.systemSettingRepository.create({ key: dbKey, value, type: 'string' });
    }
    await this.systemSettingRepository.save(setting);
  }

  async getSsoConfig() {
    const [ldapUrl, ldapBaseDn, ldapBindDn, azureTenantId, azureClientId, azureClientSecret] = await Promise.all([
      this.getSsoSetting('ldap_url'),
      this.getSsoSetting('ldap_base_dn'),
      this.getSsoSetting('ldap_bind_dn'),
      this.getSsoSetting('azure_ad_tenant_id'),
      this.getSsoSetting('azure_ad_client_id'),
      this.getSsoSetting('azure_ad_client_secret'),
    ]);

    return {
      ldap: {
        enabled: !!ldapUrl,
        url: ldapUrl,
        baseDn: ldapBaseDn,
        bindDn: ldapBindDn ? '********' : '',
      },
      azureAd: {
        enabled: !!(azureClientId),
        tenantId: azureTenantId,
        clientId: azureClientId,
        clientSecret: azureClientSecret ? '********' : '',
      },
    };
  }

  async updateSsoConfig(dto: any) {
    if (dto.ldap_url) await this.setSsoSetting('ldap_url', dto.ldap_url);
    if (dto.ldap_base_dn) await this.setSsoSetting('ldap_base_dn', dto.ldap_base_dn);
    if (dto.ldap_bind_dn && dto.ldap_bind_dn !== '********') await this.setSsoSetting('ldap_bind_dn', dto.ldap_bind_dn);
    if (dto.ldap_search_filter) await this.setSsoSetting('ldap_search_filter', dto.ldap_search_filter);
    if (dto.azure_ad_tenant_id) await this.setSsoSetting('azure_ad_tenant_id', dto.azure_ad_tenant_id);
    if (dto.azure_ad_client_id) await this.setSsoSetting('azure_ad_client_id', dto.azure_ad_client_id);
    if (dto.azure_ad_client_secret && dto.azure_ad_client_secret !== '********') await this.setSsoSetting('azure_ad_client_secret', dto.azure_ad_client_secret);
    return this.getSsoConfig();
  }
}
