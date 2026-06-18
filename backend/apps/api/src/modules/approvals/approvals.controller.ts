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
import { ApprovalsService } from './approvals.service';
import {
  CreateApprovalDto,
  ApproveDto,
  RejectDto,
  ApprovalFilterDto,
} from './dto/approval.dto';

@ApiTags('Approvals')
@ApiBearerAuth()
@Controller('approvals')
export class ApprovalsController {
  constructor(private approvalsService: ApprovalsService) {}

  @Post()
  @ApiOperation({ summary: 'Create an approval request' })
  @ApiResponse({ status: 201, description: 'Approval request created' })
  create(@Body() dto: CreateApprovalDto) {
    return this.approvalsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all approval requests' })
  @ApiResponse({ status: 200, description: 'Approval requests retrieved' })
  findAll(@Query() filter: ApprovalFilterDto) {
    return this.approvalsService.findAll(filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get approval request by ID' })
  @ApiResponse({ status: 200, description: 'Approval request found' })
  @ApiResponse({ status: 404, description: 'Approval request not found' })
  findOne(@Param('id') id: string) {
    return this.approvalsService.findOne(id);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve a request' })
  @ApiResponse({ status: 200, description: 'Request approved' })
  approve(@Param('id') id: string, @Body() dto: ApproveDto) {
    return this.approvalsService.approve(id, dto);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject a request' })
  @ApiResponse({ status: 200, description: 'Request rejected' })
  reject(@Param('id') id: string, @Body() dto: RejectDto) {
    return this.approvalsService.reject(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an approval request' })
  @ApiResponse({ status: 200, description: 'Approval request deleted' })
  remove(@Param('id') id: string) {
    return this.approvalsService.remove(id);
  }
}
