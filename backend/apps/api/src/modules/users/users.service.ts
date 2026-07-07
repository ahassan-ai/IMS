import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { AssignRolesDto } from './dto/assign-roles.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async findAll(_query?: PaginationDto): Promise<User[]> {
    return this.userRepository.find({
      relations: {
        roles: true,
        department: true,
        site: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: {
    roles: {
                                            permissions: true
    },
    department: true,
    site: true
},
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(dto: CreateUserDto): Promise<User> {
    const existing = await this.userRepository.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already registered');

    const { roleIds, password, ...data } = dto;
    const user = this.userRepository.create({
      ...data,
      passwordHash: await bcrypt.hash(password, 12),
    });

    if (roleIds?.length) {
      user.roles = await this.roleRepository.findBy({ id: In(roleIds) });
    }

    return this.userRepository.save(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    if (dto.email && dto.email !== user.email) {
      const existing = await this.userRepository.findOne({ where: { email: dto.email } });
      if (existing) throw new ConflictException('Email already registered');
    }

    const { roleIds, password, ...data } = dto;
    Object.assign(user, data);

    if (password) {
      user.passwordHash = await bcrypt.hash(password, 12);
    }

    if (roleIds) {
      user.roles = await this.roleRepository.findBy({ id: In(roleIds) });
    }

    return this.userRepository.save(user);
  }

  async assignRoles(id: string, dto: AssignRolesDto): Promise<User> {
    const user = await this.findOne(id);
    const roles = await this.roleRepository.findBy({ id: In(dto.roleIds) });
    if (roles.length !== dto.roleIds.length) {
      throw new NotFoundException('One or more roles not found');
    }
    user.roles = roles;
    return this.userRepository.save(user);
  }

  async removeRole(userId: string, roleId: string): Promise<User> {
    const user = await this.findOne(userId);
    user.roles = user.roles.filter(r => r.id !== roleId);
    return this.userRepository.save(user);
  }

  async duplicate(id: string): Promise<User> {
    return duplicateEntity(this.userRepository, id, (clone) => {
      delete clone.passwordHash;
      clone.email = `${clone.email}.copy`;
      return clone;
    });
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    const q = (query: string, params?: any[]) => this.userRepository.manager.query(query, params);

    user.roles = [];
    await this.userRepository.save(user);

    const tables: { table: string; column: string }[] = [
      { table: 'auditors', column: 'userId' },
      { table: 'audits', column: 'leadAuditorId' },
      { table: 'audits', column: 'createdById' },
      { table: 'audits', column: 'approvedById' },
      { table: 'audit_programs', column: 'approvedById' },
      { table: 'audit_programs', column: 'createdById' },
      { table: 'audit_attachments', column: 'uploadedById' },
      { table: 'audit_activity_logs', column: 'userId' },
      { table: 'audit_follow_ups', column: 'ownerId' },
      { table: 'audit_follow_ups', column: 'closureRecommendedById' },
      { table: 'audit_follow_ups', column: 'closureApprovedById' },
      { table: 'attachments', column: 'uploadedById' },
      { table: 'checklist_evidence', column: 'uploadedById' },
      { table: 'checklist_responses', column: 'auditorId' },
      { table: 'checklist_responses', column: 'auditeeId' },
      { table: 'documents', column: 'ownerId' },
      { table: 'document_versions', column: 'createdById' },
      { table: 'document_versions', column: 'approvedById' },
      { table: 'document_distributions', column: 'recipientId' },
      { table: 'findings', column: 'responsibleUserId' },
      { table: 'findings', column: 'createdById' },
      { table: 'findings', column: 'closedById' },
      { table: 'ncrs', column: 'responsibleOwnerId' },
      { table: 'ncr_verifications', column: 'verifiedById' },
      { table: 'ncr_investigations', column: 'investigatorId' },
      { table: 'ncr_investigations', column: 'approvedById' },
      { table: 'capa_records', column: 'responsiblePersonId' },
      { table: 'capa_records', column: 'createdById' },
      { table: 'capa_actions', column: 'responsibleUserId' },
      { table: 'capa_effectiveness_evaluations', column: 'evaluatorId' },
      { table: 'approvals', column: 'requestedById' },
      { table: 'approvals', column: 'approvedById' },
      { table: 'activity_logs', column: 'userId' },
      { table: 'risks', column: 'ownerId' },
      { table: 'risk_escalations', column: 'escalatedById' },
      { table: 'risk_escalations', column: 'escalatedToId' },
      { table: 'opportunities', column: 'ownerId' },
      { table: 'compliance_obligations', column: 'ownerId' },
      { table: 'review_outputs', column: 'responsiblePersonId' },
      { table: 'management_reviews', column: 'conductedById' },
      { table: 'digital_signatures', column: 'userId' },
      { table: 'notifications', column: 'userId' },
      { table: 'root_cause_analyses', column: 'createdById' },
      { table: 'auditor_competence_records', column: 'assessorId' },
      { table: 'departments', column: 'managerId' },
      { table: 'sites', column: 'managerId' },
    ];

    for (const { table, column } of tables) {
      await q(`UPDATE "${table}" SET "${column}" = NULL WHERE "${column}" = $1`, [id]);
    }

    await q(`DELETE FROM "audit_auditors" WHERE "usersId" = $1`, [id]);
    await q(`DELETE FROM "audit_auditees" WHERE "usersId" = $1`, [id]);

    await this.userRepository.remove(user);
  }
}
