import { Client } from 'pg';
import * as bcrypt from 'bcryptjs';

async function main() {
  const dbPassword = process.env.DB_PASSWORD;
  if (!dbPassword) {
    console.error('FATAL: DB_PASSWORD environment variable is required');
    process.exit(1);
  }
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USERNAME || 'postgres',
    password: dbPassword,
    database: process.env.DB_DATABASE || 'ims_db',
  });
  await client.connect();
  const password = process.argv[2];
  if (!password || password.length < 8) {
    console.error('Usage: npx ts-node scripts/reset-password.ts <new-password (min 8 chars)>');
    await client.end();
    process.exit(1);
  }
  const hash = await bcrypt.hash(password, 12);
  const result = await client.query(
    `UPDATE users SET "passwordHash" = $1 WHERE email = 'admin@ims-system.com' RETURNING id, email`,
    [hash]
  );
  if (result.rows.length > 0) {
    console.log(`Password updated for: ${result.rows[0].email}`);
    const result2 = await client.query(
      `UPDATE users SET "passwordHash" = $1 WHERE email LIKE '%ims-system.com'`,
      [hash]
    );
    console.log(`Updated ${result2.rowCount} user(s)`);
  } else {
    console.log('No admin user found. Database might not be seeded yet.');
    console.log('Run: npm run seed (with SEED_DEMO_PASSWORD set)');
  }
  await client.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
