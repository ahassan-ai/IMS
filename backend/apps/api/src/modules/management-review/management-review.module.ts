import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ManagementReviewController } from './management-review.controller';
import { ManagementReviewService } from './management-review.service';
import { ManagementReview } from './entities/management-review.entity';
import { ReviewInput } from './entities/review-input.entity';
import { ReviewOutput } from './entities/review-output.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ManagementReview, ReviewInput, ReviewOutput]),
    AuditTrailModule,
  ],
  controllers: [ManagementReviewController],
  providers: [ManagementReviewService],
  exports: [ManagementReviewService],
})
export class ManagementReviewModule {}
