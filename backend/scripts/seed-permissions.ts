import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';

const PERMISSIONS: { module: string; actions: string[] }[] = [
  { module: 'ai', actions: ['write'] },
  { module: 'approval', actions: ['read', 'write', 'delete'] },
  { module: 'asset', actions: ['read', 'write', 'delete'] },
  { module: 'attachment', actions: ['read', 'write', 'delete'] },
  { module: 'audit', actions: ['read', 'write', 'delete'] },
  { module: 'audit_trail', actions: ['read', 'write'] },
  { module: 'backup', actions: ['read', 'write', 'delete'] },
  { module: 'capa', actions: ['read', 'write', 'delete'] },
  { module: 'certificate', actions: ['read', 'write', 'delete'] },
  { module: 'checklist', actions: ['read', 'write', 'delete'] },
  { module: 'clause', actions: ['read', 'write', 'delete'] },
  { module: 'customer_satisfaction', actions: ['read', 'write', 'delete'] },
  { module: 'dashboard', actions: ['read', 'write', 'delete'] },
  { module: 'department', actions: ['read', 'write', 'delete'] },
  { module: 'digital_signature', actions: ['read', 'write', 'delete'] },
  { module: 'document', actions: ['read', 'write', 'delete'] },
  { module: 'finding', actions: ['read', 'write', 'delete'] },
  { module: 'integration', actions: ['read', 'write', 'delete'] },
  { module: 'iso_standard', actions: ['read', 'write', 'delete'] },
  { module: 'knowledge', actions: ['read', 'write', 'delete'] },
  { module: 'management_review', actions: ['read', 'write', 'delete'] },
  { module: 'meeting', actions: ['read', 'write', 'delete'] },
  { module: 'ncr', actions: ['read', 'write', 'delete'] },
  { module: 'notification', actions: ['read', 'write'] },
  { module: 'ohs', actions: ['read', 'write', 'delete'] },
  { module: 'organization', actions: ['read', 'write', 'delete'] },
  { module: 'privacy', actions: ['read', 'write', 'delete'] },
  { module: 'program', actions: ['read', 'write'] },
  { module: 'project', actions: ['read', 'write', 'delete'] },
  { module: 'report', actions: ['read', 'write', 'delete'] },
  { module: 'risk', actions: ['read', 'write', 'delete'] },
  { module: 'role', actions: ['read', 'write'] },
  { module: 'root_cause_analysis', actions: ['read', 'write', 'delete'] },
  { module: 'settings', actions: ['read', 'write'] },
  { module: 'site', actions: ['read', 'write', 'delete'] },
  { module: 'suggestion', actions: ['read', 'write', 'delete'] },
  { module: 'supplier', actions: ['read', 'write', 'delete'] },
  { module: 'training', actions: ['read', 'write', 'delete'] },
  { module: 'user', actions: ['read', 'write', 'delete'] },
  { module: 'workflow', actions: ['read', 'write', 'delete'] },
];

async function seedPermissions() {
  const ds = new DataSource({ ...dataSourceOptions, synchronize: false });
  await ds.initialize();
  console.log('Connected');

  const existing = await ds.query(`SELECT COUNT(*) as cnt FROM permissions`);
  if (parseInt(existing[0].cnt) > 0) {
    console.log(`Permissions already exist (${existing[0].cnt}), skipping creation`);
    const roles = await ds.query(`SELECT id, slug FROM roles`);
    const perms = await ds.query(`SELECT id FROM permissions`);
    for (const role of roles) {
      for (const perm of perms) {
        await ds.query(
          `INSERT INTO role_permissions ("rolesId", "permissionsId") VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [role.id, perm.id]
        );
      }
    }
    console.log(`Assigned ${perms.length} permissions to ${roles.length} roles`);
    await ds.destroy();
    return;
  }

  let count = 0;
  for (const { module, actions } of PERMISSIONS) {
    for (const action of actions) {
      const name = `${module}:${action}`;
      const slug = `${module}:${action}`;
      await ds.query(
        `INSERT INTO permissions (id, name, slug, module, action) VALUES (gen_random_uuid(), $1, $2, $3, $4) ON CONFLICT DO NOTHING`,
        [name, slug, module, action]
      );
      count++;
    }
  }
  console.log(`Created ${count} permissions`);

  const roles = await ds.query(`SELECT id, slug FROM roles`);
  const perms = await ds.query(`SELECT id FROM permissions`);
  for (const role of roles) {
    for (const perm of perms) {
      await ds.query(
        `INSERT INTO role_permissions ("rolesId", "permissionsId") VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [role.id, perm.id]
      );
    }
  }
  console.log(`Assigned ${perms.length} permissions to ${roles.length} roles`);

  await ds.destroy();
  console.log('Permission seed complete!');
}

seedPermissions().catch((err) => {
  console.error('Permission seed failed:', err);
  process.exit(1);
});
