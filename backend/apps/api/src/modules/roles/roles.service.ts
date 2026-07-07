import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, In, DataSource } from 'typeorm';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    @InjectDataSource() private dataSource: DataSource,
  ) {}

  async create(dto: CreateRoleDto): Promise<Role> {
    const existing = await this.roleRepository.findOne({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException('Role slug already exists');

    let permissions: Permission[] = [];
    if (dto.permissionIds?.length) {
      permissions = await this.permissionRepository.findBy({ id: In(dto.permissionIds) });
      if (permissions.length !== dto.permissionIds.length) {
        throw new BadRequestException('Some permissions not found');
      }
    }

    const role = this.roleRepository.create({
      name: dto.name,
      slug: dto.slug,
      description: dto.description,
      isSystem: dto.isSystem ?? false,
      permissions,
    });

    return this.roleRepository.save(role);
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: {
    permissions: true
},
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: {
    permissions: true
},
    });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async update(id: string, dto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);

    if (role.isSystem) {
      if (dto.slug && dto.slug !== role.slug) {
        throw new BadRequestException('Cannot change slug of system role');
      }
      if (dto.name && dto.name !== role.name) {
        throw new ForbiddenException('Cannot change name of system role');
      }
      if (dto.permissionIds) {
        throw new ForbiddenException('Cannot change permissions of system role');
      }
      if (dto.description !== undefined) {
        throw new ForbiddenException('Cannot change description of system role');
      }
    }

    if (dto.name) role.name = dto.name;
    if (dto.description !== undefined) role.description = dto.description;

    if (dto.permissionIds) {
      const permissions = await this.permissionRepository.findBy({ id: In(dto.permissionIds) });
      if (permissions.length !== dto.permissionIds.length) {
        throw new BadRequestException('Some permissions not found');
      }
      role.permissions = permissions;
    }

    return this.roleRepository.save(role);
  }

  async remove(id: string): Promise<void> {
    const role = await this.findOne(id);
    if (role.isSystem) {
      throw new BadRequestException('Cannot delete system role');
    }
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.query('DELETE FROM user_roles WHERE "roleId" = $1', [id]);
      await queryRunner.manager.remove(role);
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async duplicate(id: string, name?: string): Promise<Role> {
    return duplicateEntity(this.roleRepository, id, (clone) => {
      if (name) clone.name = name;
      clone.slug = `${clone.slug}-copy`;
      clone.isSystem = false;
      return clone;
    });
  }

  async findAllPermissions(): Promise<Permission[]> {
    return this.permissionRepository.find({
      order: { module: 'ASC', action: 'ASC' },
    });
  }
}
