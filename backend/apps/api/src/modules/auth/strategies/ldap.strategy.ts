import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import LdapAuthStrategy from 'passport-ldapauth';

@Injectable()
export class LdapStrategy extends PassportStrategy(LdapAuthStrategy, 'ldap') {
  private readonly logger = new Logger(LdapStrategy.name);

  constructor(configService: ConfigService) {
    const ldapUrl = configService.get<string>('LDAP_URL');
    const ldapBaseDn = configService.get<string>('LDAP_BASE_DN');

    super({
      server: {
        url: ldapUrl || 'ldap://localhost:389',
        bindDN: configService.get<string>('LDAP_BIND_DN') || '',
        bindCredentials: configService.get<string>('LDAP_BIND_PASSWORD') || '',
        searchBase: ldapBaseDn || 'dc=example,dc=com',
        searchFilter: configService.get<string>('LDAP_SEARCH_FILTER') || '(mail={{username}})',
        reconnect: true,
        timeout: 10000,
        connectTimeout: 10000,
      },
      usernameField: 'email',
      passwordField: 'password',
      passReqToCallback: true,
    });
  }

  async validate(user: any): Promise<any> {
    if (!user) {
      throw new UnauthorizedException('LDAP authentication failed');
    }
    return {
      email: (user.mail || user.userPrincipalName || user.cn || '').toLowerCase(),
      firstName: user.givenName || user.displayName || user.cn || '',
      lastName: user.sn || '',
      displayName: user.displayName || user.cn || '',
      department: user.department || '',
      title: user.title || '',
      phone: user.telephoneNumber || '',
      ldapDn: user.dn || '',
      groups: user.memberOf || [],
    };
  }
}
