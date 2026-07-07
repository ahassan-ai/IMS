import { IsEmail, IsString, IsOptional, IsBoolean, IsArray, MinLength, MaxLength, Matches, NotContains } from 'class-validator';

export class CreateUserDto {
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

  @IsOptional()
  @IsString()
  @MaxLength(200)
  jobTitle?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9a-fA-F-]{36}$/, { message: 'departmentId must be a valid UUID' })
  departmentId?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9a-fA-F-]{36}$/, { message: 'siteId must be a valid UUID' })
  siteId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Matches(/^[+]?[\d\s()-]{7,20}$/, { message: 'phone must be a valid phone number' })
  phone?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  roleIds?: string[];
}
