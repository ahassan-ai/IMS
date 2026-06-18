import { IsArray, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddClauseDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  clauseIds: string[];
}
