import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SearchQueryDto } from './dto/search.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Search')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('search')
export class SearchController {
  constructor(private searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: 'Search across entities' })
  @ApiResponse({ status: 200, description: 'Search results' })
  search(@Query() query: SearchQueryDto) {
    return this.searchService.search(query.q, query.type, query.page, query.limit);
  }

  @Post('semantic')
  @ApiOperation({ summary: 'Perform semantic search' })
  @ApiResponse({ status: 200, description: 'Semantic search results' })
  semanticSearch(@Body() body: { q: string; page?: number; limit?: number }) {
    return this.searchService.semanticSearch(body.q, body.page, body.limit);
  }
}
