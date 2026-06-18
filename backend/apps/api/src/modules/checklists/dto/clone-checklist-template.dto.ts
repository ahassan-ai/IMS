import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CloneChecklistTemplateDto {
  @ApiProperty()
  @IsString()
  name: string;
}
