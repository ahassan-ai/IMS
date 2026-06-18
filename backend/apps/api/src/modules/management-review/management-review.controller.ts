import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ManagementReviewService } from './management-review.service';
import {
  CreateManagementReviewDto,
  UpdateManagementReviewDto,
  AddReviewInputDto,
  AddReviewOutputDto,
} from './dto/management-review.dto';

@ApiTags('Management Review')
@ApiBearerAuth()
@Controller('management-review')
export class ManagementReviewController {
  constructor(private managementReviewService: ManagementReviewService) {}

  @Post()
  create(@Body() dto: CreateManagementReviewDto) {
    return this.managementReviewService.create(dto);
  }

  @Get()
  findAll() {
    return this.managementReviewService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.managementReviewService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateManagementReviewDto) {
    return this.managementReviewService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.managementReviewService.remove(id);
  }

  @Post(':id/inputs')
  addInput(@Param('id') id: string, @Body() dto: AddReviewInputDto) {
    return this.managementReviewService.addInput(id, dto);
  }

  @Post(':id/outputs')
  addOutput(@Param('id') id: string, @Body() dto: AddReviewOutputDto) {
    return this.managementReviewService.addOutput(id, dto);
  }

  @Get(':id/generate-inputs')
  generateInputs(@Param('id') id: string) {
    return this.managementReviewService.generateInputs(id);
  }
}
