import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';

async function fixPerms() {
  const ds = new DataSource({ ...dataSourceOptions, synchronize: false });
  await ds.initialize();
  console.log('Connected');

  // Check the join table columns
  const columns = await ds.query(
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'role_permissions' ORDER BY ordinal_position"
  );
  console.log('Columns:', columns.map((c: any) => c.column_name).join(', '));

  // Get all permissions and roles
  const permissions = await ds.query('SELECT id FROM permissions');
  const roles = await ds.query('SELECT id, slug FROM roles');
  console.log(`${permissions.length} permissions, ${roles.length} roles`);

  // Assign all permissions to all roles
  for (const role of roles) {
    for (const perm of permissions) {
      await ds.query(
        `INSERT INTO role_permissions ("rolesId", "permissionsId") VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [role.id, perm.id]
      );
    }
  }
  console.log('Permissions assigned to all roles');

  // Ensure admin user has the admin role
  const adminUser = await ds.query("SELECT id FROM users WHERE email = 'admin@ims-system.com'");
  const rolesAll = await ds.query("SELECT id, name, slug FROM roles");
  console.log('Roles:', rolesAll.map((r: any) => r.slug).join(', '));

  // Find role matching 'admin' or 'system_administrator'
  const adminRole = rolesAll.find((r: any) => r.slug === 'admin' || r.slug === 'system_administrator');
  if (adminUser.length > 0 && adminRole) {
    await ds.query(
      `INSERT INTO user_roles ("usersId", "rolesId") VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [adminUser[0].id, adminRole.id]
    );
    console.log(`Admin role '${adminRole.slug}' assigned to admin user`);
  } else {
    console.log('Admin user or role not found');
    if (adminUser.length === 0) console.log('No admin user found');
    if (!adminRole) console.log('No matching role found');
  }

  await ds.destroy();
  console.log('Done');
}

fixPerms().catch((err) => {
  console.error('Fix failed:', err.message);
  process.exit(1);
});
