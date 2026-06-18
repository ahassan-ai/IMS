import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ManagementReviewController } from './management-review.controller';
import { ManagementReviewService } from './management-review.service';
import { ManagementReview } from './entities/management-review.entity';
import { ReviewInput } from './entities/review-input.entity';
import { ReviewOutput } from './entities/review-output.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ManagementReview, ReviewInput, ReviewOutput]),
  ],
  controllers: [ManagementReviewController],
  providers: [ManagementReviewService],
  exports: [ManagementReviewService],
})
export class ManagementReviewModule {}
