import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RootCauseAnalysis } from './entities/root-cause-analysis.entity';
import { CreateRootCauseAnalysisDto } from './dto/create-root-cause-analysis.dto';
import { UpdateRootCauseAnalysisDto } from './dto/update-root-cause-analysis.dto';

@Injectable()
export class RootCauseAnalysisService {
  constructor(
    @InjectRepository(RootCauseAnalysis)
    private readonly repo: Repository<RootCauseAnalysis>,
  ) {}

  async create(dto: CreateRootCauseAnalysisDto, userId: string): Promise<RootCauseAnalysis> {
    const analysis = this.repo.create({ ...dto, createdById: userId });
    return this.repo.save(analysis);
  }

  async findAll(sourceType?: string, sourceId?: string): Promise<RootCauseAnalysis[]> {
    const where: any = {};
    if (sourceType) where.sourceType = sourceType;
    if (sourceId) where.sourceId = sourceId;
    return this.repo.find({ where, relations: ['createdBy'], order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<RootCauseAnalysis> {
    const analysis = await this.repo.findOne({ where: { id }, relations: ['createdBy'] });
    if (!analysis) throw new NotFoundException('Root cause analysis not found');
    return analysis;
  }

  async update(id: string, dto: UpdateRootCauseAnalysisDto): Promise<RootCauseAnalysis> {
    const analysis = await this.findOne(id);
    Object.assign(analysis, dto);
    return this.repo.save(analysis);
  }

  async remove(id: string): Promise<void> {
    const analysis = await this.findOne(id);
    await this.repo.remove(analysis);
  }
}
