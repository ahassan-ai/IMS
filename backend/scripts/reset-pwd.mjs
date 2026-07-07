import pg from 'pg';
import bcrypt from 'bcryptjs';
const { Client } = pg;
async function main() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'P@ssw0rd123',
    database: process.env.DB_DATABASE || 'ims_db',
  });
  await client.connect();
  const password = process.argv[2] || 'Password@123';
  const hash = await bcrypt.hash(password, 12);
  const result = await client.query(`UPDATE users SET "passwordHash" = $1 WHERE email = 'admin@ims-system.com' RETURNING id, email`, [hash]);
  if (result.rows.length > 0) {
    console.log(`Password updated for: ${result.rows[0].email}`);
    const result2 = await client.query(`UPDATE users SET "passwordHash" = $1 WHERE email LIKE '%ims-system.com'`, [hash]);
    console.log(`Updated ${result2.rowCount} users. New password for all: ${password}`);
  } else {
    console.log('No admin user found. Run: npm run seed (with SEED_DEMO_PASSWORD set)');
  }
  await client.end();
}
main().catch(e => { console.error(e); process.exit(1); });
