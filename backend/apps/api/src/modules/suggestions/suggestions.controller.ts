import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { SuggestionsService } from './suggestions.service';
import { CreateSuggestionDto, UpdateSuggestionDto } from './dto/suggestion.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('suggestions')
export class SuggestionsController {
  constructor(private readonly service: SuggestionsService) {}

  @Post() @Permissions('suggestion', 'write') create(@Body() dto: CreateSuggestionDto, @CurrentUser('id') userId: string) { return this.service.create(dto, userId); }
  @Get() @Permissions('suggestion', 'read') findAll(@Query() pagination: PaginationDto) { return this.service.findAll(pagination); }
  @Get(':id') @Permissions('suggestion', 'read') findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Put(':id') @Permissions('suggestion', 'write') update(@Param('id') id: string, @Body() dto: UpdateSuggestionDto, @CurrentUser('id') userId: string) { return this.service.update(id, dto, userId); }
  @Post(':id/duplicate') @Permissions('suggestion', 'write') duplicate(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) { return this.service.duplicate(id, dto.name, userId); }
  @Delete(':id') @Permissions('suggestion', 'delete') remove(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.remove(id, userId); }
}
