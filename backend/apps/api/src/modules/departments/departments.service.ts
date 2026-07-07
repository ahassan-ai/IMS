import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from './entities/department.entity';
import { User } from '../users/entities/user.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateDepartmentDto, userId?: string): Promise<Department> {
    const department = this.departmentRepository.create(dto);
    const saved = await this.departmentRepository.save(department);
    await this.auditTrailService.log({
      entityType: 'department',
      entityId: saved.id,
      action: 'department.created',
      metadata: { name: saved.name, code: saved.code },
      userId,
    });
    return saved;
  }

  async findAll(): Promise<Department[]> {
    return this.departmentRepository.find({
      relations: {
    parent: true,
    children: true,
    manager: true
},
      order: { name: 'ASC' },
    });
  }

  async findByName(name: string): Promise<Department | null> {
    return this.departmentRepository.findOne({ where: { name }, relations: {
    parent: true,
    manager: true
} });
  }

  async findOne(id: string): Promise<Department> {
    const department = await this.departmentRepository.findOne({
      where: { id },
      relations: {
    parent: true,
    children: true,
    manager: true
},
    });
    if (!department) throw new NotFoundException('Department not found');
    return department;
  }

  async update(id: string, dto: UpdateDepartmentDto, userId?: string): Promise<Department> {
    const department = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (department as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(department, dto);
    const saved = await this.departmentRepository.save(department);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'department',
        entityId: id,
        action: 'department.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }
    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const department = await this.findOne(id);
    await this.departmentRepository.update({ parentId: id }, { parentId: null });
    await this.departmentRepository.manager.update(User, { departmentId: id }, { departmentId: null });
    await this.departmentRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'department',
      entityId: id,
      action: 'department.deleted',
      metadata: { name: department.name, code: department.code },
      userId,
    });
  }

  async duplicate(id: string, name?: string, userId?: string): Promise<Department> {
    const duplicated = await duplicateEntity(this.departmentRepository, id, (clone) => {
      if (name) clone.name = name;
      return clone;
    });
    await this.auditTrailService.log({
      entityType: 'department',
      entityId: duplicated.id,
      action: 'department.duplicated',
      metadata: { name: duplicated.name, sourceId: id },
      userId,
    });
    return duplicated;
  }

  async getTree(): Promise<Department[]> {
    const departments = await this.departmentRepository.find({
      relations: {
    children: true,
    manager: true
},
      order: { name: 'ASC' },
    });
    const map = new Map<string, Department>();
    const roots: Department[] = [];

    for (const dept of departments) {
      map.set(dept.id, dept);
      dept.children = [];
    }

    for (const dept of departments) {
      if (dept.parentId && map.has(dept.parentId)) {
        map.get(dept.parentId)!.children.push(dept);
      } else {
        roots.push(dept);
      }
    }

    return roots;
  }
}
