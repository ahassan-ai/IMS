const { Client } = require("pg");

async function assign() {
  const c = new Client({ host: "localhost", port: 5432, user: "postgres", database: "ims_db" });
  await c.connect();
  
  const u = await c.query("SELECT id FROM users WHERE email = $1", ["admin@ims-system.com"]);
  const r = await c.query("SELECT id FROM roles WHERE slug = $1", ["admin"]);
  
  if (u.rows[0] && r.rows[0]) {
    await c.query('INSERT INTO user_roles ("usersId", "rolesId") VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [u.rows[0].id, r.rows[0].id]);
    console.log("Admin role assigned");
  } else {
    console.log("User or role not found");
  }
  
  await c.end();
}
assign().catch(console.error);
