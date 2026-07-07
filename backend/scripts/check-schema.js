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
  const res = await client.query(
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'user_roles' ORDER BY ordinal_position"
  );
  console.log(JSON.stringify(res.rows, null, 2));
  await client.end();
}
main().catch(e => { console.error(e.message); process.exit(1); });
