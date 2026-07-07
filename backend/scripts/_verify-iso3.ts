import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  const rows = await ds.query(`SELECT s.id, s.code, s.name, s.version, COUNT(c.id) as clause_count FROM iso_standards s LEFT JOIN iso_clauses c ON c."standardId" = s.id GROUP BY s.id ORDER BY s.name`);
  console.log('ISO standards with clause counts:');
  for (const r of rows) {
    console.log('  - [' + r.code + '] ' + r.name + ' v' + r.version + ' | clauses: ' + r.clause_count);
  }
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
