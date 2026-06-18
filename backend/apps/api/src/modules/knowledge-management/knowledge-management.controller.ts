import {
  Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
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
  create(@Body() dto: CreateKnowledgeArticleDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query() filter: KnowledgeArticleFilterDto) {
    return this.service.findAll(filter);
  }

  @Get('categories')
  getCategories() {
    return this.service.getCategories();
  }

  @Get('recent')
  getRecent(@Query('limit') limit?: string) {
    return this.service.getRecent(limit ? Number(limit) : 5);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateKnowledgeArticleDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}