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

  // Delete user_roles for admin
  await client.query("DELETE FROM user_roles WHERE \"usersId\" IN (SELECT id FROM users WHERE email = 'admin@ims-system.com')");
  console.log('Deleted user_roles for admin');

  // Delete admin user
  await client.query("DELETE FROM users WHERE email = 'admin@ims-system.com'");
  console.log('Deleted admin user');

  await client.end();
}
main().catch(e => { console.error(e.message); process.exit(1); });
