import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  const rows = await ds.query('SELECT id, email, "firstName", "lastName" FROM users');
  console.log('Users:', JSON.stringify(rows, null, 2));
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
