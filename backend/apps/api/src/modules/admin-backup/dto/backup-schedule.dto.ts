import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BackupScheduleConfigDto {
  @ApiProperty({ description: 'Enable periodic backups' })
  enabled: boolean;

  @ApiPropertyOptional({ description: 'Cron expression for backup schedule', example: '0 2 * * *' })
  cron?: string;

  @ApiPropertyOptional({ description: 'Number of recent backups to retain', example: 10 })
  retention?: number;
}
