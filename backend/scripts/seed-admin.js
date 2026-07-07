const { Client } = require("pg");
const bcrypt = require("bcryptjs");

async function seedAdmin() {
  const dbPassword = process.env.DB_PASSWORD;
  if (!dbPassword) { console.error('FATAL: DB_PASSWORD environment variable is required'); process.exit(1); }
  const seedPwd = process.env.SEED_DEMO_PASSWORD;
  if (!seedPwd || seedPwd.length < 8) { console.error('FATAL: SEED_DEMO_PASSWORD environment variable is required (min 8 chars)'); process.exit(1); }

  const c = new Client({ host: process.env.DB_HOST || 'localhost', port: parseInt(process.env.DB_PORT || '5432'), user: process.env.DB_USERNAME || 'postgres', password: dbPassword, database: process.env.DB_DATABASE || 'ims_db' });
  await c.connect();

  const hash = await bcrypt.hash(seedPwd, 12);
  const depts = await c.query("SELECT id FROM departments LIMIT 1");
  const deptId = depts.rows[0]?.id;

  const r = await c.query(
    `INSERT INTO users (id, email, "passwordHash", "firstName", "lastName", "jobTitle", "departmentId", "isActive")
     VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, true) RETURNING id`,
    ["admin@ims-system.com", hash, "System", "Administrator", "System Admin", deptId]
  );

  const adminRole = await c.query("SELECT id FROM roles WHERE slug = $1", ["admin"]);
  if (adminRole.rows[0]) {
    await c.query('INSERT INTO user_roles ("usersId", "rolesId") VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [r.rows[0].id, adminRole.rows[0].id]);
  }

  console.log("Admin user created:", r.rows[0].id);
  await c.end();
}

seedAdmin().catch(console.error);
