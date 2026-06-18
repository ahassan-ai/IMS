import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsString, IsOptional, IsEmail } from 'class-validator';
import { MailService } from './mail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

export class TestMailDto {
  @IsEmail()
  to: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  message?: string;
}

export class SendMailDto {
  @IsEmail()
  to: string;

  @IsString()
  subject: string;

  @IsString()
  message: string;
}

@ApiTags('Mail')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('mail')
export class MailController {
  constructor(private mailService: MailService) {}

  @Get('config')
  @ApiOperation({ summary: 'Get mail configuration' })
  @ApiResponse({ status: 200, description: 'Mail configuration retrieved' })
  async getConfig() {
    return this.mailService.getConfig();
  }

  @Post('configure')
  @ApiOperation({ summary: 'Configure mail service' })
  @ApiResponse({ status: 200, description: 'Mail service configured' })
  async configure() {
    return this.mailService.configure();
  }

  @Post('test')
  @ApiOperation({ summary: 'Send test email' })
  @ApiResponse({ status: 200, description: 'Test email sent' })
  async test(@Body() dto: TestMailDto) {
    await this.mailService.sendMail(
      dto.to,
      dto.subject || 'IMS Platform - Test Email',
      dto.message || '<h1>Test Email</h1><p>If you received this, SMTP is working correctly.</p>',
    );
    return { message: `Test email sent to ${dto.to}` };
  }

  @Post('send')
  @ApiOperation({ summary: 'Send an email' })
  @ApiResponse({ status: 200, description: 'Email sent' })
  async send(@Body() dto: SendMailDto) {
    await this.mailService.sendMail(dto.to, dto.subject, dto.message);
    return { message: `Email sent to ${dto.to}` };
  }
}
