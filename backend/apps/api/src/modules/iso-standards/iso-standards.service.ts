import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsoStandard } from './entities/iso-standard.entity';
import { IsoClause } from './entities/iso-clause.entity';
import { CreateIsoStandardDto } from './dto/create-iso-standard.dto';
import { UpdateIsoStandardDto } from './dto/update-iso-standard.dto';
import { CreateIsoClauseDto } from './dto/create-iso-clause.dto';
import { UpdateIsoClauseDto } from './dto/update-iso-clause.dto';

@Injectable()
export class IsoStandardsService {
  constructor(
    @InjectRepository(IsoStandard)
    private standardRepository: Repository<IsoStandard>,
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
  ) {}

  async create(dto: CreateIsoStandardDto): Promise<IsoStandard> {
    const standard = this.standardRepository.create(dto);
    return this.standardRepository.save(standard);
  }

  async findAll(): Promise<IsoStandard[]> {
    return this.standardRepository.find({
      relations: ['clauses'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<IsoStandard> {
    const standard = await this.standardRepository.findOne({
      where: { id },
      relations: ['clauses'],
    });
    if (!standard) throw new NotFoundException('ISO standard not found');
    return standard;
  }

  async update(id: string, dto: UpdateIsoStandardDto): Promise<IsoStandard> {
    const standard = await this.findOne(id);
    Object.assign(standard, dto);
    return this.standardRepository.save(standard);
  }

  async remove(id: string): Promise<void> {
    const standard = await this.findOne(id);
    await this.clauseRepository.delete({ standardId: id });
    await this.standardRepository.remove(standard);
  }

  async addClause(standardId: string, dto: CreateIsoClauseDto): Promise<IsoClause> {
    const standard = await this.standardRepository.findOne({ where: { id: standardId } });
    if (!standard) throw new NotFoundException('ISO standard not found');
    const clause = this.clauseRepository.create({ ...dto, standardId });
    return this.clauseRepository.save(clause);
  }

  async updateClause(id: string, dto: UpdateIsoClauseDto): Promise<IsoClause> {
    const clause = await this.clauseRepository.findOne({ where: { id } });
    if (!clause) throw new NotFoundException('Clause not found');
    Object.assign(clause, dto);
    return this.clauseRepository.save(clause);
  }

  async removeClause(id: string): Promise<void> {
    const clause = await this.clauseRepository.findOne({ where: { id } });
    if (!clause) throw new NotFoundException('Clause not found');
    await this.clauseRepository.remove(clause);
  }

  async findAllClauses(): Promise<IsoClause[]> {
    return this.clauseRepository.find({ relations: ['standard'] });
  }

  async findClauseTree(standardId: string): Promise<IsoClause[]> {
    const clauses = await this.clauseRepository.find({
      where: { standardId },
      order: { clauseNumber: 'ASC' },
    });
    return this.buildTree(clauses);
  }

  private buildTree(clauses: IsoClause[]): IsoClause[] {
    const map = new Map<string, IsoClause>();
    const roots: IsoClause[] = [];

    for (const clause of clauses) {
      map.set(clause.id, { ...clause, children: [] });
    }
    for (const clause of clauses) {
      if (clause.parentId && map.has(clause.parentId)) {
        map.get(clause.parentId)!.children!.push(map.get(clause.id)!);
      } else if (!clause.parentId) {
        roots.push(map.get(clause.id)!);
      }
    }
    return roots;
  }
}
