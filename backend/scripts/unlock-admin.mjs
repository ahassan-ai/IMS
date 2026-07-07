import pg from 'pg';
import bcrypt from 'bcryptjs';
const { Client } = pg;

async function main() {
  const client = new Client({
    host: 'localhost', port: 5432, user: 'postgres',
    password: 'P@ssw0rd123', database: 'ims_db',
  });
  await client.connect();

  const pwd = process.argv[2] || 'Password@123';
  const hash = await bcrypt.hash(pwd, 12);

  const r1 = await client.query(
    `UPDATE users SET "passwordHash" = $1, "loginAttempts" = 0, "lockedUntil" = NULL WHERE email = 'admin@ims-system.com' RETURNING email, "loginAttempts"`,
    [hash]
  );
  if (r1.rows.length > 0) {
    console.log('Admin unlocked. New password:', pwd);
  } else {
    console.log('Admin user not found. DB may not be seeded.');
    console.log('Run: SEED_DEMO_PASSWORD=Password@123 npm run seed');
  }
  await client.end();
}
main().catch(e => { console.error(e); process.exit(1); });
