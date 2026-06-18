import { IsArray, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddAuditorDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  auditorIds: string[];
}
