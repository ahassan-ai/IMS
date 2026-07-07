import { Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { JwksClient } from 'jwks-rsa';
import AzureAdOAuth2Strategy from 'passport-azure-ad-oauth2';

@Injectable()
export class AzureAdStrategy extends PassportStrategy(AzureAdOAuth2Strategy, 'azure-ad') {
  private readonly logger = new Logger(AzureAdStrategy.name);
  private readonly tenantId: string;
  private readonly clientId: string;
  private jwksClient: JwksClient;

  constructor(configService: ConfigService) {
    const tenantId = configService.get<string>('AZURE_AD_TENANT_ID') || 'common';
    const clientId = configService.get<string>('AZURE_AD_CLIENT_ID') || '';

    super({
      clientID: clientId,
      clientSecret: configService.get<string>('AZURE_AD_CLIENT_SECRET') || '',
      callbackURL: configService.get<string>('AZURE_AD_CALLBACK_URL') || 'http://localhost:3000/api/v1/auth/sso/azure/callback',
      resource: configService.get<string>('AZURE_AD_RESOURCE') || 'https://graph.microsoft.com',
      tenant: tenantId,
      scope: ['openid', 'email', 'profile', 'User.Read'],
    });

    this.tenantId = tenantId;
    this.clientId = clientId;
    this.jwksClient = new JwksClient({
      jwksUri: `https://login.microsoftonline.com/${tenantId}/discovery/v2.0/keys`,
      cache: true,
      cacheMaxAge: 3600000,
    });
  }

  async validate(accessToken: string, refreshToken: string, params: any, profile: any): Promise<any> {
    const idToken = params?.id_token;
    if (!idToken) {
      throw new Error('No id_token returned from Azure AD');
    }
    const decoded = await this.verifyAzureToken(idToken);
    return {
      email: (decoded.preferred_username || decoded.upn || decoded.email || '').toLowerCase(),
      firstName: decoded.given_name || '',
      lastName: decoded.family_name || '',
      displayName: decoded.name || '',
      oid: decoded.oid || '',
      tid: decoded.tid || '',
      groups: decoded.groups || [],
      accessToken,
    };
  }

  private async verifyAzureToken(idToken: string): Promise<any> {
    const decodedHeader = jwt.decode(idToken, { complete: true }) as { header: { kid: string }; payload: any } | null;
    if (!decodedHeader?.header?.kid) {
      throw new Error('Invalid token header');
    }

    const signingKey = await this.jwksClient.getSigningKey(decodedHeader.header.kid);
    const publicKey = signingKey.getPublicKey();

    return jwt.verify(idToken, publicKey, {
      algorithms: ['RS256'],
      issuer: `https://login.microsoftonline.com/${this.tenantId}/v2.0`,
      audience: this.clientId,
    });
  }
}
