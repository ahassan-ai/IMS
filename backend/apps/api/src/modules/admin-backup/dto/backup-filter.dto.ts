import { ApiPropertyOptional } from '@nestjs/swagger';

export class BackupFilterDto {
  @ApiPropertyOptional({ enum: ['manual', 'scheduled'] })
  type?: 'manual' | 'scheduled';

  @ApiPropertyOptional({ enum: ['running', 'completed', 'failed'] })
  status?: 'running' | 'completed' | 'failed';

  @ApiPropertyOptional({ type: Number })
  page?: number;

  @ApiPropertyOptional({ type: Number })
  limit?: number;
}
