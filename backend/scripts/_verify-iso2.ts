import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  const rows = await ds.query('SELECT id, name, code, version, description FROM iso_standards ORDER BY name');
  console.log('ISO standards count:', rows.length);
  for (const r of rows) {
    console.log('  - [' + r.code + '] ' + r.name + ' v' + r.version + ' | desc len: ' + (r.description || '').length);
  }
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
