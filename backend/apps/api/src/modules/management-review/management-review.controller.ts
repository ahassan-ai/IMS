import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ManagementReviewService } from './management-review.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import {
  CreateManagementReviewDto,
  UpdateManagementReviewDto,
  AddReviewInputDto,
  AddReviewOutputDto,
} from './dto/management-review.dto';

@ApiTags('Management Review')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('management-review')
export class ManagementReviewController {
  constructor(private managementReviewService: ManagementReviewService) {}

  @Post()
  @Permissions('management_review', 'write')
  @ApiOperation({ summary: 'Create a management review' })
  @ApiResponse({ status: 201, description: 'Management review created' })
  create(@Body() dto: CreateManagementReviewDto, @CurrentUser('id') userId: string) {
    return this.managementReviewService.create(dto, userId);
  }

  @Get()
  @Permissions('management_review', 'read')
  @ApiOperation({ summary: 'Get all management reviews' })
  @ApiResponse({ status: 200, description: 'Management reviews retrieved' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.managementReviewService.findAll(paginationDto);
  }

  @Get(':id')
  @Permissions('management_review', 'read')
  @ApiOperation({ summary: 'Get management review by ID' })
  @ApiResponse({ status: 200, description: 'Management review found' })
  @ApiResponse({ status: 404, description: 'Management review not found' })
  findOne(@Param('id') id: string) {
    return this.managementReviewService.findOne(id);
  }

  @Patch(':id')
  @Permissions('management_review', 'write')
  @ApiOperation({ summary: 'Update a management review' })
  @ApiResponse({ status: 200, description: 'Management review updated' })
  update(@Param('id') id: string, @Body() dto: UpdateManagementReviewDto, @CurrentUser('id') userId: string) {
    return this.managementReviewService.update(id, dto, userId);
  }

  @Post(':id/duplicate')
  @Permissions('management_review', 'write')
  @ApiOperation({ summary: 'Duplicate a management review' })
  @ApiResponse({ status: 201, description: 'Management review duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto) {
    return this.managementReviewService.duplicate(id, dto.name);
  }

  @Delete(':id')
  @Permissions('management_review', 'delete')
  @ApiOperation({ summary: 'Delete a management review' })
  @ApiResponse({ status: 200, description: 'Management review deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.managementReviewService.remove(id, userId);
  }

  @Post(':id/inputs')
  @Permissions('management_review', 'write')
  @ApiOperation({ summary: 'Add input to management review' })
  @ApiResponse({ status: 201, description: 'Input added' })
  addInput(@Param('id') id: string, @Body() dto: AddReviewInputDto, @CurrentUser('id') userId: string) {
    return this.managementReviewService.addInput(id, dto, userId);
  }

  @Post(':id/outputs')
  @Permissions('management_review', 'write')
  @ApiOperation({ summary: 'Add output to management review' })
  @ApiResponse({ status: 201, description: 'Output added' })
  addOutput(@Param('id') id: string, @Body() dto: AddReviewOutputDto, @CurrentUser('id') userId: string) {
    return this.managementReviewService.addOutput(id, dto, userId);
  }

  @Get(':id/generate-inputs')
  @Permissions('management_review', 'read')
  @ApiOperation({ summary: 'Generate inputs for management review' })
  @ApiResponse({ status: 200, description: 'Inputs generated' })
  generateInputs(@Param('id') id: string) {
    return this.managementReviewService.generateInputs(id);
  }
}
