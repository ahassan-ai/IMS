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
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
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
  @ApiOperation({ summary: 'Create a management review' })
  @ApiResponse({ status: 201, description: 'Management review created' })
  create(@Body() dto: CreateManagementReviewDto) {
    return this.managementReviewService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all management reviews' })
  @ApiResponse({ status: 200, description: 'Management reviews retrieved' })
  findAll() {
    return this.managementReviewService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get management review by ID' })
  @ApiResponse({ status: 200, description: 'Management review found' })
  @ApiResponse({ status: 404, description: 'Management review not found' })
  findOne(@Param('id') id: string) {
    return this.managementReviewService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a management review' })
  @ApiResponse({ status: 200, description: 'Management review updated' })
  update(@Param('id') id: string, @Body() dto: UpdateManagementReviewDto) {
    return this.managementReviewService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a management review' })
  @ApiResponse({ status: 200, description: 'Management review deleted' })
  remove(@Param('id') id: string) {
    return this.managementReviewService.remove(id);
  }

  @Post(':id/inputs')
  @ApiOperation({ summary: 'Add input to management review' })
  @ApiResponse({ status: 201, description: 'Input added' })
  addInput(@Param('id') id: string, @Body() dto: AddReviewInputDto) {
    return this.managementReviewService.addInput(id, dto);
  }

  @Post(':id/outputs')
  @ApiOperation({ summary: 'Add output to management review' })
  @ApiResponse({ status: 201, description: 'Output added' })
  addOutput(@Param('id') id: string, @Body() dto: AddReviewOutputDto) {
    return this.managementReviewService.addOutput(id, dto);
  }

  @Get(':id/generate-inputs')
  @ApiOperation({ summary: 'Generate inputs for management review' })
  @ApiResponse({ status: 200, description: 'Inputs generated' })
  generateInputs(@Param('id') id: string) {
    return this.managementReviewService.generateInputs(id);
  }
}
