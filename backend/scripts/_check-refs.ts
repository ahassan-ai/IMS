import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  // Get old standard IDs
  const oldCodes = ['ISO9001', 'ISO14001', 'ISO45001'];
  for (const code of oldCodes) {
    const rows = await ds.query(`SELECT id, name FROM iso_standards WHERE code = $1`, [code]);
    if (rows.length === 0) continue;
    const sid = rows[0].id;
    const ctRefs = await ds.query(`SELECT COUNT(*) as c FROM checklist_templates WHERE "standardId" = $1`, [sid]);
    console.log(`${rows[0].name} (${code}, ${sid}): checklist_templates refs = ${ctRefs[0].c}`);
  }
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
