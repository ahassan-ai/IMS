import { IsString, IsIn } from 'class-validator';

const VALID_STATUSES = ['draft', 'published', 'active', 'archived', 'obsolete'];

export class StatusDto {
  @IsString()
  @IsIn(VALID_STATUSES)
  status: string;
}
