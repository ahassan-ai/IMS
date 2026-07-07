import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  const oldCodes = ['ISO9001', 'ISO14001', 'ISO45001'];
  for (const code of oldCodes) {
    const rows = await ds.query(`SELECT id, name FROM iso_standards WHERE code = $1`, [code]);
    if (rows.length === 0) {
      console.log(`No standard found with code "${code}"`);
      continue;
    }
    const sid = rows[0].id;
    const clauseCount = (await ds.query(`SELECT COUNT(*) as c FROM iso_clauses WHERE "standardId" = $1`, [sid]))[0].c;
    console.log(`Deleting ${rows[0].name} (${code}) with ${clauseCount} clauses...`);
    await ds.query(`DELETE FROM iso_clauses WHERE "standardId" = $1`, [sid]);
    await ds.query(`DELETE FROM iso_standards WHERE id = $1`, [sid]);
    console.log(`  Deleted.`);
  }
  const remaining = await ds.query('SELECT code, name FROM iso_standards ORDER BY name');
  console.log('\nRemaining standards:');
  for (const r of remaining) {
    console.log(`  - ${r.name} (${r.code})`);
  }
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
