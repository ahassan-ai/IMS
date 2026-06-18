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
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  create(@Body() dto: CreateApprovalDto) {
    return this.approvalsService.create(dto);
  }

  @Get()
  findAll(@Query() filter: ApprovalFilterDto) {
    return this.approvalsService.findAll(filter);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.approvalsService.findOne(id);
  }

  @Patch(':id/approve')
  approve(@Param('id') id: string, @Body() dto: ApproveDto) {
    return this.approvalsService.approve(id, dto);
  }

  @Patch(':id/reject')
  reject(@Param('id') id: string, @Body() dto: RejectDto) {
    return this.approvalsService.reject(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.approvalsService.remove(id);
  }
}
