import { DataSource } from 'typeorm';
import { Role } from '../../backend/apps/api/src/modules/roles/entities/role.entity';
import { Permission } from '../../backend/apps/api/src/modules/roles/entities/permission.entity';
import { User } from '../../backend/apps/api/src/modules/users/entities/user.entity';
import * as bcrypt from 'bcryptjs';

export async function seedRolesPermissions(dataSource: DataSource) {
  const roleRepo = dataSource.getRepository(Role);
  const permissionRepo = dataSource.getRepository(Permission);
  const userRepo = dataSource.getRepository(User);

  const modules = [
    'audit', 'finding', 'ncr', 'capa', 'program', 'checklist',
    'report', 'user', 'role', 'document', 'risk', 'system', 'backup',
    'auditor', 'management_review', 'dashboard', 'ai', 'integration',
    'notification', 'audit_trail', 'supplier', 'customer_satisfaction',
    'asset', 'meeting', 'training', 'ohs', 'privacy', 'workflow',
    'department', 'site', 'project', 'organization', 'iso_standard',
    'certificate', 'clause', 'knowledge', 'suggestion', 'approval',
    'digital_signature', 'attachment', 'root_cause_analysis', 'settings',
  ];
  const actions = ['read', 'write', 'delete'];

  const permissions: Permission[] = [];
  for (const module of modules) {
    for (const action of actions) {
      const perm = permissionRepo.create({
        name: `${module}:${action}`,
        slug: `${module}.${action}`,
        module,
        action,
      });
      permissions.push(await permissionRepo.save(perm));
    }
  }

  const roles = [
    { name: 'System Administrator', slug: 'admin', isSystem: true },
    { name: 'Quality Manager', slug: 'quality_manager', isSystem: true },
    { name: 'Lead Auditor', slug: 'lead_auditor', isSystem: true },
    { name: 'Internal Auditor', slug: 'internal_auditor', isSystem: true },
    { name: 'Department Manager', slug: 'dept_manager', isSystem: true },
    { name: 'Auditee', slug: 'auditee', isSystem: true },
    { name: 'Process Owner', slug: 'process_owner', isSystem: true },
    { name: 'Top Management', slug: 'top_management', isSystem: true },
    { name: 'Document Controller', slug: 'doc_controller', isSystem: true },
    { name: 'Viewer', slug: 'viewer', isSystem: true },
  ];

  const savedRoles: Role[] = [];
  for (const roleData of roles) {
    const role = roleRepo.create(roleData);
    role.permissions = permissions;
    savedRoles.push(await roleRepo.save(role));
  }

  const seedPassword = process.env.SEED_DEMO_PASSWORD;
  if (!seedPassword || seedPassword.length < 8) {
    throw new Error('SEED_DEMO_PASSWORD environment variable is required (min 8 chars). Run with: SEED_DEMO_PASSWORD=<strong-password> npm run seed');
  }

  const adminUser = userRepo.create({
    email: 'admin@ims-system.com',
    passwordHash: await bcrypt.hash(seedPassword, 12),
    firstName: 'System',
    lastName: 'Administrator',
    jobTitle: 'System Administrator',
    isActive: true,
  });
  await userRepo.save(adminUser);

  const adminRole = await roleRepo.findOne({ where: { slug: 'admin' } });
  if (adminRole) {
    await dataSource
      .createQueryBuilder()
      .insert()
      .into('user_roles')
      .values({ userId: adminUser.id, roleId: adminRole.id })
      .execute();
  }

  console.log('Seeded: roles, permissions, and admin user');
}
