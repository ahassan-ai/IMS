import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBackupDto {
  @ApiPropertyOptional({ description: 'Optional label for the backup', example: 'Pre-deployment backup' })
  label?: string;
}
