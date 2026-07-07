import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto, UpdateSupplierDto, CreateSupplierEvaluationDto } from './dto/supplier.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly service: SuppliersService) {}

  @Post() @Permissions('supplier', 'write') create(@Body() dto: CreateSupplierDto, @CurrentUser('id') userId: string) { return this.service.create(dto, userId); }
  @Get() @Permissions('supplier', 'read') findAll(@Query() pagination: PaginationDto) { return this.service.findAll(pagination); }
  @Get(':id') @Permissions('supplier', 'read') findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Put(':id') @Permissions('supplier', 'write') update(@Param('id') id: string, @Body() dto: UpdateSupplierDto, @CurrentUser('id') userId: string) { return this.service.update(id, dto, userId); }
  @Post(':id/duplicate') @Permissions('supplier', 'write') duplicate(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) { return this.service.duplicate(id, dto.name, userId); }
  @Delete(':id') @Permissions('supplier', 'delete') remove(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.remove(id, userId); }
  @Post('evaluations') @Permissions('supplier', 'write') addEvaluation(@Body() dto: CreateSupplierEvaluationDto, @CurrentUser('id') userId: string) { return this.service.addEvaluation(dto, userId); }
  @Get(':id/evaluations') @Permissions('supplier', 'read') findEvaluations(@Param('id') id: string) { return this.service.findEvaluations(id); }
}
