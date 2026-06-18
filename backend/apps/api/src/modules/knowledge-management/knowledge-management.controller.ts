import {
  Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { KnowledgeManagementService } from './knowledge-management.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateKnowledgeArticleDto, UpdateKnowledgeArticleDto, KnowledgeArticleFilterDto } from './dto/knowledge.dto';

@ApiTags('Knowledge Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('knowledge-management')
export class KnowledgeManagementController {
  constructor(private readonly service: KnowledgeManagementService) {}

  @Post()
  @ApiOperation({ summary: 'Create a knowledge article' })
  @ApiResponse({ status: 201, description: 'Knowledge article created' })
  create(@Body() dto: CreateKnowledgeArticleDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all knowledge articles' })
  @ApiResponse({ status: 200, description: 'Knowledge articles retrieved' })
  findAll(@Query() filter: KnowledgeArticleFilterDto) {
    return this.service.findAll(filter);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get knowledge categories' })
  @ApiResponse({ status: 200, description: 'Categories retrieved' })
  getCategories() {
    return this.service.getCategories();
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent knowledge articles' })
  @ApiResponse({ status: 200, description: 'Recent articles retrieved' })
  getRecent(@Query('limit') limit?: string) {
    return this.service.getRecent(limit ? Number(limit) : 5);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get knowledge article by ID' })
  @ApiResponse({ status: 200, description: 'Knowledge article found' })
  @ApiResponse({ status: 404, description: 'Knowledge article not found' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a knowledge article' })
  @ApiResponse({ status: 200, description: 'Knowledge article updated' })
  update(@Param('id') id: string, @Body() dto: UpdateKnowledgeArticleDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a knowledge article' })
  @ApiResponse({ status: 200, description: 'Knowledge article deleted' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}