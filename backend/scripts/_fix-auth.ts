import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  const hash = await bcrypt.hash('password', 12);
  await ds.query('UPDATE users SET "passwordHash" = $1, "isActive" = true, "lockoutUntil" = NULL WHERE email = $2', [hash, 'admin@example.com']);
  console.log('Admin password reset + unlocked');
  const row = await ds.query('SELECT id, email, "isActive" FROM users WHERE email = $1', ['admin@example.com']);
  console.log(JSON.stringify(row[0]));
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
