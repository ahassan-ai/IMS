import { IsOptional, IsString, IsIn } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { IsoStandardStatuses } from './create-iso-standard.dto';

export class IsoStandardFilterDto extends PaginationDto {
  @ApiPropertyOptional({ enum: IsoStandardStatuses })
  @IsOptional()
  @IsIn(IsoStandardStatuses)
  status?: typeof IsoStandardStatuses[number];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  version?: string;
}
