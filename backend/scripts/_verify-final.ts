import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  // Get standards with clauses count
  const rows = await ds.query(`SELECT s.code, s.name, s.version, s."isActive", COUNT(c.id)::int as clauses FROM iso_standards s LEFT JOIN iso_clauses c ON c."standardId" = s.id GROUP BY s.id ORDER BY s.name`);
  console.log('ISO standards in DB:');
  for (const r of rows) {
    console.log(`  [${r.code}] ${r.name} v${r.version} | active=${r.isActive} | ${r.clauses} clauses`);
  }
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
