const { Client } = require('pg');
async function main() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USERNAME || 'postgres',
    password: (() => { const pw = process.env.DB_PASSWORD; if (!pw) throw new Error('DB_PASSWORD env var required'); return pw; })(),
    database: process.env.DB_DATABASE || 'ims_db',
  });
  await client.connect();

  const perms = await client.query('SELECT COUNT(*) FROM permissions');
  console.log('Permissions:', perms.rows[0].count);

  const roles = await client.query('SELECT COUNT(*) FROM roles');
  console.log('Roles:', roles.rows[0].count);

  const userRoles = await client.query('SELECT COUNT(*) FROM user_roles');
  console.log('User roles:', userRoles.rows[0].count);

  const rolePerms = await client.query('SELECT COUNT(*) FROM roles_permissions');
  console.log('Role permissions:', rolePerms.rows[0].count);

  await client.end();
}
main().catch(e => { console.error(e.message); process.exit(1); });
