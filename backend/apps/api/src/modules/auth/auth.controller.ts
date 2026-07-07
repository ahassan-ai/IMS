import { Controller, Post, Get, Patch, Body, UseGuards, Res, Req, UnauthorizedException, Inject } from '@nestjs/common';
import { Response, Request } from 'express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard } from '@nestjs/passport';
import * as crypto from 'crypto';
import { AuthService } from './auth.service';
import { TokenService } from './token.service';
import { ProfileService } from './profile.service';
import { SsoService } from './sso.service';
import { LoginDto, RegisterDto, UpdateProfileDto, ForgotPasswordDto, ResetPasswordDto } from './dto/login.dto';
import { LdapLoginDto, AzureAdCallbackDto, SsoConfigDto } from './dto/sso-login.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CsrfGuard } from '../../common/csrf/csrf.guard';
import { CsrfService } from '../../common/csrf/csrf.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private tokenService: TokenService,
    private profileService: ProfileService,
    private ssoService: SsoService,
    private csrfService: CsrfService,
    private configService: ConfigService,
  ) {}

  private get isProduction(): boolean {
    return this.configService.get<string>('NODE_ENV', 'development') === 'production';
  }

  private setCookies(res: Response, accessToken: string, refreshToken: string, userId?: string) {
    const sameSite = this.isProduction ? 'strict' as const : 'lax' as const;
    const cookieOptions = {
      httpOnly: true,
      secure: this.isProduction,
      sameSite,
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    };
    res.cookie('accessToken', accessToken, cookieOptions);
    res.cookie('refreshToken', refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    const sessionId = crypto.randomBytes(16).toString('hex');
    const csrfToken = userId
      ? this.csrfService.generateToken(userId, sessionId)
      : this.csrfService.generateToken('anonymous', sessionId);
    res.cookie('csrf-token', csrfToken, {
      httpOnly: false,
      secure: this.isProduction,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
    });
  }

  private clearCookies(res: Response) {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.clearCookie('csrf-token');
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('login')
  @ApiOperation({ summary: 'Login', description: 'Authenticate user with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.login(dto);
    this.setCookies(res, result.accessToken, result.refreshToken, result.user.id);
    return { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken };
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('register')
  @ApiOperation({ summary: 'Register', description: 'Create new user account' })
  @ApiResponse({ status: 201, description: 'Registration successful' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.register(dto);
    this.setCookies(res, result.accessToken, result.refreshToken, result.user.id);
    return { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken };
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseGuards(CsrfGuard)
  @Post('refresh')
  @ApiOperation({ summary: 'Refresh token', description: 'Refresh access token using refresh token cookie' })
  @ApiResponse({ status: 200, description: 'Token refreshed' })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.refreshToken || '';
    if (!refreshToken) {
      this.clearCookies(res);
      throw new UnauthorizedException('Refresh token missing');
    }
    const result = await this.tokenService.refreshToken(refreshToken);
    this.setCookies(res, result.accessToken, result.refreshToken, result.user.id);
    return { user: result.user, accessToken: result.accessToken };
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('forgot-password')
  @ApiOperation({ summary: 'Request password reset', description: 'Send password reset email' })
  @ApiResponse({ status: 201, description: 'Reset email sent if account exists' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password with token', description: 'Reset password using token from email' })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @ApiOperation({ summary: 'Logout', description: 'Clear auth cookies and invalidate session' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  logout(@Res({ passthrough: true }) res: Response) {
    this.clearCookies(res);
    return { success: true };
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiOperation({ summary: 'Get profile', description: 'Get current authenticated user profile' })
  @ApiResponse({ status: 200, description: 'Profile retrieved' })
  getProfile(@CurrentUser('id') userId: string) {
    return this.profileService.getProfile(userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  @ApiOperation({ summary: 'Update profile', description: 'Update current authenticated user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated' })
  updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.profileService.updateProfile(userId, dto);
  }

  @Public()
  @Post('sso/ldap')
  @UseGuards(AuthGuard('ldap'))
  @ApiOperation({ summary: 'SSO Login via LDAP', description: 'Authenticate using LDAP credentials' })
  @ApiResponse({ status: 200, description: 'LDAP login successful' })
  @ApiResponse({ status: 401, description: 'Invalid LDAP credentials' })
  async ssoLdapLogin(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    const result = await this.ssoService.ssoLdapLogin(req.user);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken };
  }

  @Public()
  @Get('sso/azure')
  @ApiOperation({ summary: 'Initiate Azure AD SSO login', description: 'Redirects to Microsoft login page' })
  @ApiResponse({ status: 302, description: 'Redirect to Microsoft login' })
  ssoAzureRedirect(@Res() res: Response) {
    const tenantId = this.configService.get<string>('AZURE_AD_TENANT_ID', 'common');
    const clientId = this.configService.get<string>('AZURE_AD_CLIENT_ID', '');
    const redirectUri = this.configService.get<string>('AZURE_AD_CALLBACK_URL', 'http://localhost:3000/api/v1/auth/sso/azure/callback');
    const url = `https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/authorize?client_id=${encodeURIComponent(clientId)}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&response_mode=query&scope=${encodeURIComponent('openid email profile User.Read')}`;
    return res.redirect(url);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('sso/azure/callback')
  @ApiOperation({ summary: 'Azure AD SSO callback', description: 'Handle Azure AD authorization code callback' })
  @ApiResponse({ status: 200, description: 'Azure AD login successful' })
  @ApiResponse({ status: 401, description: 'Azure AD authentication failed' })
  async ssoAzureCallback(@Body() dto: AzureAdCallbackDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.ssoService.ssoAzureAdLogin(dto.code);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken };
  }

  @ApiBearerAuth()
  @Roles('admin', 'super_admin')
  @Permissions('settings', 'write')
  @Get('sso/config')
  @ApiOperation({ summary: 'Get SSO configuration', description: 'Get current SSO settings (LDAP/Azure AD)' })
  @ApiResponse({ status: 200, description: 'SSO config retrieved' })
  getSsoConfig() {
    return this.ssoService.getSsoConfig();
  }

  @ApiBearerAuth()
  @Roles('admin', 'super_admin')
  @Permissions('settings', 'write')
  @Patch('sso/config')
  @ApiOperation({ summary: 'Update SSO configuration', description: 'Update SSO settings (LDAP/Azure AD)' })
  @ApiResponse({ status: 200, description: 'SSO config updated' })
  updateSsoConfig(@Body() dto: SsoConfigDto) {
    return this.ssoService.updateSsoConfig(dto);
  }
}
