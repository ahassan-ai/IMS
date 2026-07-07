import { IsString, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LdapLoginDto {
  @ApiProperty() @IsEmail()
  email: string;

  @ApiProperty() @IsString()
  password: string;
}

export class AzureAdCallbackDto {
  @ApiProperty() @IsString()
  code: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  state?: string;
}

export class SsoConfigDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  ldap_url?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  ldap_base_dn?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  ldap_bind_dn?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  ldap_search_filter?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  azure_ad_tenant_id?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  azure_ad_client_id?: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  azure_ad_client_secret?: string;
}
