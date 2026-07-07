import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Site } from './entities/site.entity';
import { Audit } from '../audits/entities/audit.entity';
import { Project } from '../projects/entities/project.entity';
import { User } from '../users/entities/user.entity';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';

@Injectable()
export class SitesService {
  constructor(
    @InjectRepository(Site)
    private siteRepository: Repository<Site>,
  ) {}

  async create(dto: CreateSiteDto): Promise<Site> {
    const site = this.siteRepository.create(dto);
    return this.siteRepository.save(site);
  }

  async findAll(): Promise<Site[]> {
    return this.siteRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Site> {
    const site = await this.siteRepository.findOne({ where: { id } });
    if (!site) throw new NotFoundException('Site not found');
    return site;
  }

  async update(id: string, dto: UpdateSiteDto): Promise<Site> {
    const site = await this.findOne(id);
    Object.assign(site, dto);
    return this.siteRepository.save(site);
  }

  async duplicate(id: string, name?: string): Promise<Site> {
    return duplicateEntity(this.siteRepository, id, (clone) => {
      if (name) clone.name = name;
      return clone;
    });
  }

  async remove(id: string): Promise<void> {
    const site = await this.findOne(id);
    await this.siteRepository.manager.update(Audit, { siteId: id }, { siteId: null });
    await this.siteRepository.manager.update(Project, { siteId: id }, { siteId: null });
    await this.siteRepository.manager.update(User, { siteId: id }, { siteId: null });
    await this.siteRepository.remove(site);
  }
}
