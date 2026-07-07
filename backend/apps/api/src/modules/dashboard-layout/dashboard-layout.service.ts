import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DashboardLayout } from './entities/dashboard-layout.entity';
import { CreateDashboardLayoutDto, UpdateDashboardLayoutDto } from './dto/dashboard-layout.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class DashboardLayoutService {
  constructor(
    @InjectRepository(DashboardLayout)
    private layoutRepo: Repository<DashboardLayout>,
    private auditTrailService: AuditTrailService,
  ) {}

  async findByUser(userId: string): Promise<DashboardLayout[]> {
    return this.layoutRepo.find({
      where: { userId },
      order: { isDefault: 'DESC', updatedAt: 'DESC' },
    });
  }

  async findDefault(userId: string): Promise<DashboardLayout | null> {
    return this.layoutRepo.findOne({ where: { userId, isDefault: true } });
  }

  async create(dto: CreateDashboardLayoutDto, userId?: string): Promise<DashboardLayout> {
    if (dto.isDefault) {
      await this.layoutRepo.update({ userId, isDefault: true }, { isDefault: false });
    }
    const layout = this.layoutRepo.create({ ...dto, userId });
    const saved = await this.layoutRepo.save(layout);
    await this.auditTrailService.log({
      action: 'dashboard_layout.created',
      entityType: 'dashboard_layout',
      entityId: saved.id,
      userId,
    });
    return saved;
  }

  async update(id: string, dto: UpdateDashboardLayoutDto, userId?: string): Promise<DashboardLayout> {
    const layout = await this.layoutRepo.findOne({ where: { id, userId } });
    if (!layout) throw new NotFoundException('Dashboard layout not found');
    const oldState = { ...layout } as unknown as Record<string, unknown>;
    if (dto.isDefault && !layout.isDefault) {
      await this.layoutRepo.update({ userId, isDefault: true }, { isDefault: false });
    }
    Object.assign(layout, dto);
    const saved = await this.layoutRepo.save(layout);
    const savedObj = { ...saved } as unknown as Record<string, unknown>;
    const changes: Record<string, unknown> = {};
    for (const key of Object.keys(dto)) {
      if (JSON.stringify(oldState[key]) !== JSON.stringify(savedObj[key])) {
        changes[key] = { from: oldState[key], to: savedObj[key] };
      }
    }
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        action: 'dashboard_layout.updated',
        entityType: 'dashboard_layout',
        entityId: id,
        changes,
        userId,
      });
    }
    return saved;
  }

  async delete(id: string, userId?: string): Promise<void> {
    const result = await this.layoutRepo.delete({ id, userId });
    if (result.affected === 0) throw new NotFoundException('Dashboard layout not found');
    await this.auditTrailService.log({
      action: 'dashboard_layout.deleted',
      entityType: 'dashboard_layout',
      entityId: id,
      userId,
    });
  }
}
