import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Departments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Post()
  @Permissions('department', 'write')
  @ApiOperation({ summary: 'Create a new department' })
  @ApiResponse({ status: 201, description: 'Department created' })
  create(@Body() dto: CreateDepartmentDto, @CurrentUser('id') userId: string) {
    return this.departmentsService.create(dto, userId);
  }

  @Get()
  @Permissions('department', 'read')
  @ApiOperation({ summary: 'Get all departments' })
  @ApiResponse({ status: 200, description: 'Departments retrieved' })
  findAll() {
    return this.departmentsService.findAll();
  }

  @Get('tree')
  @Permissions('department', 'read')
  @ApiOperation({ summary: 'Get department tree' })
  @ApiResponse({ status: 200, description: 'Department tree retrieved' })
  getTree() {
    return this.departmentsService.getTree();
  }

  @Get(':id')
  @Permissions('department', 'read')
  @ApiOperation({ summary: 'Get department by ID' })
  @ApiResponse({ status: 200, description: 'Department found' })
  @ApiResponse({ status: 404, description: 'Department not found' })
  findOne(@Param('id') id: string) {
    return this.departmentsService.findOne(id);
  }

  @Patch(':id')
  @Permissions('department', 'write')
  @ApiOperation({ summary: 'Update a department' })
  @ApiResponse({ status: 200, description: 'Department updated' })
  update(@Param('id') id: string, @Body() dto: UpdateDepartmentDto, @CurrentUser('id') userId: string) {
    return this.departmentsService.update(id, dto, userId);
  }

  @Post(':id/duplicate')
  @Permissions('department', 'write')
  @ApiOperation({ summary: 'Duplicate a department' })
  @ApiResponse({ status: 201, description: 'Department duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) {
    return this.departmentsService.duplicate(id, dto.name, userId);
  }

  @Delete(':id')
  @Permissions('department', 'delete')
  @ApiOperation({ summary: 'Delete a department' })
  @ApiResponse({ status: 200, description: 'Department deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.departmentsService.remove(id, userId);
  }
}
