const { Client } = require("pg");

async function check() {
  const c = new Client({ host: "localhost", port: 5432, user: "postgres", database: "ims_db" });
  await c.connect();
  const r = await c.query('SELECT email, "firstName", "emailNotifications" FROM users WHERE email = $1', ["admin@ims-system.com"]);
  console.log(JSON.stringify(r.rows[0], null, 2));
  await c.end();
}
check().catch(console.error);
