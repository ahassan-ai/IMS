import { IsEmail, IsString, MinLength, MaxLength, Matches, IsOptional, IsBoolean, NotContains } from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password: string;
}

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/, { message: 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character' })
  password: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @NotContains('<', { message: 'firstName must not contain HTML tags' })
  @NotContains('>', { message: 'firstName must not contain HTML tags' })
  @Matches(/^[^<>{}()=+`]*(?:\s[^<>{}()=+`]*)*$/, { message: 'firstName contains invalid characters' })
  firstName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @NotContains('<', { message: 'lastName must not contain HTML tags' })
  @NotContains('>', { message: 'lastName must not contain HTML tags' })
  @Matches(/^[^<>{}()=+`]*(?:\s[^<>{}()=+`]*)*$/, { message: 'lastName contains invalid characters' })
  lastName: string;
}

export class RefreshTokenDto {
  @IsString()
  refreshToken: string;
}

export class ForgotPasswordDto {
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @IsString()
  token: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/, { message: 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character' })
  password: string;
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @NotContains('<', { message: 'firstName must not contain HTML tags' })
  @NotContains('>', { message: 'firstName must not contain HTML tags' })
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @NotContains('<', { message: 'lastName must not contain HTML tags' })
  @NotContains('>', { message: 'lastName must not contain HTML tags' })
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  jobTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Matches(/^[+]?[\d\s()-]{7,20}$/, { message: 'phone must be a valid phone number' })
  phone?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/, { message: 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, and one number' })
  password?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsOptional()
  @IsBoolean()
  emailNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  smsNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  whatsappNotifications?: boolean;

  @IsOptional()
  @IsBoolean()
  auditReminders?: boolean;

  @IsOptional()
  @IsBoolean()
  ncrAlerts?: boolean;

  @IsOptional()
  @IsBoolean()
  capaUpdates?: boolean;

  @IsOptional()
  @IsBoolean()
  documentApprovals?: boolean;
}
