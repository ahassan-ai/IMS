import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateFollowUpDto {
  @IsString()
  description: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  assignedTo?: string;

  @IsString()
  @IsOptional()
  response?: string;
}
