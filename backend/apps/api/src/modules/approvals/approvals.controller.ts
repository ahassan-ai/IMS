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
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ApprovalsService } from './approvals.service';
import {
  CreateApprovalDto,
  ApproveDto,
  RejectDto,
  ApprovalFilterDto,
} from './dto/approval.dto';

@ApiTags('Approvals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('approvals')
export class ApprovalsController {
  constructor(private approvalsService: ApprovalsService) {}

  @Post()
  @Permissions('approval', 'write')
  @ApiOperation({ summary: 'Create an approval request' })
  @ApiResponse({ status: 201, description: 'Approval request created' })
  create(@Body() dto: CreateApprovalDto, @CurrentUser('id') userId: string) {
    return this.approvalsService.create(dto, userId);
  }

  @Get()
  @Permissions('approval', 'read')
  @ApiOperation({ summary: 'Get all approval requests' })
  @ApiResponse({ status: 200, description: 'Approval requests retrieved' })
  findAll(@Query() filter: ApprovalFilterDto) {
    return this.approvalsService.findAll(filter);
  }

  @Get(':id')
  @Permissions('approval', 'read')
  @ApiOperation({ summary: 'Get approval request by ID' })
  @ApiResponse({ status: 200, description: 'Approval request found' })
  @ApiResponse({ status: 404, description: 'Approval request not found' })
  findOne(@Param('id') id: string) {
    return this.approvalsService.findOne(id);
  }

  @Patch(':id/approve')
  @Permissions('approval', 'write')
  @ApiOperation({ summary: 'Approve a request' })
  @ApiResponse({ status: 200, description: 'Request approved' })
  approve(@Param('id') id: string, @Body() dto: ApproveDto, @CurrentUser('id') userId: string) {
    return this.approvalsService.approve(id, dto, userId);
  }

  @Patch(':id/reject')
  @Permissions('approval', 'write')
  @ApiOperation({ summary: 'Reject a request' })
  @ApiResponse({ status: 200, description: 'Request rejected' })
  reject(@Param('id') id: string, @Body() dto: RejectDto, @CurrentUser('id') userId: string) {
    return this.approvalsService.reject(id, dto, userId);
  }

  @Delete(':id')
  @Permissions('approval', 'delete')
  @ApiOperation({ summary: 'Delete an approval request' })
  @ApiResponse({ status: 200, description: 'Approval request deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.approvalsService.remove(id, userId);
  }
}
