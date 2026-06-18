import { IsString, IsOptional, IsNumber, IsUUID } from 'class-validator';

export class CreateAgendaDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  duration?: number;

  @IsString()
  @IsOptional()
  assignedTo?: string;

  @IsNumber()
  @IsOptional()
  sortOrder?: number;
}
