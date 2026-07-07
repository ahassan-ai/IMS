import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { AssignRolesDto } from './dto/assign-roles.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions('user', 'read')
  @Roles('admin')
  @ApiOperation({ summary: 'List users', description: 'Get all users (admin only)' })
  @ApiResponse({ status: 200, description: 'Users list retrieved' })
  findAll(@Query() query: PaginationDto) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  @Permissions('user', 'read')
  @Roles('admin')
  @ApiOperation({ summary: 'Get user', description: 'Get user by ID (admin only)' })
  @ApiResponse({ status: 200, description: 'User found' })
  @ApiResponse({ status: 404, description: 'User not found' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Post()
  @Permissions('user', 'write')
  @Roles('admin')
  @ApiOperation({ summary: 'Create user', description: 'Create new user (admin only)' })
  @ApiResponse({ status: 201, description: 'User created' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Patch(':id')
  @Permissions('user', 'write')
  @Roles('admin')
  @ApiOperation({ summary: 'Update user', description: 'Update user details (admin only)' })
  @ApiResponse({ status: 200, description: 'User updated' })
  @ApiResponse({ status: 404, description: 'User not found' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Post(':id/roles')
  @Permissions('user', 'write')
  @Roles('admin')
  @ApiOperation({ summary: 'Assign roles', description: 'Assign roles to user (admin only)' })
  @ApiResponse({ status: 200, description: 'Roles assigned' })
  assignRoles(@Param('id') id: string, @Body() dto: AssignRolesDto) {
    return this.usersService.assignRoles(id, dto);
  }

  @Delete(':id/roles/:roleId')
  @Permissions('user', 'delete')
  @Roles('admin')
  @ApiOperation({ summary: 'Remove role', description: 'Remove role from user (admin only)' })
  @ApiResponse({ status: 200, description: 'Role removed' })
  removeRole(@Param('id') id: string, @Param('roleId') roleId: string) {
    return this.usersService.removeRole(id, roleId);
  }

  @Post(':id/duplicate')
  @Permissions('user', 'write')
  @Roles('admin')
  @ApiOperation({ summary: 'Duplicate user', description: 'Duplicate a user (admin only)' })
  @ApiResponse({ status: 201, description: 'User duplicated' })
  duplicate(@Param('id') id: string) {
    return this.usersService.duplicate(id);
  }

  @Delete(':id')
  @Permissions('user', 'delete')
  @Roles('admin')
  @ApiOperation({ summary: 'Delete user', description: 'Delete user (admin only)' })
  @ApiResponse({ status: 200, description: 'User deleted' })
  @ApiResponse({ status: 404, description: 'User not found' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
