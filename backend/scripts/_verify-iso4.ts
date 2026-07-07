import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  const oldCodes = ['ISO9001', 'ISO14001', 'ISO45001'];
  for (const code of oldCodes) {
    const standard = await ds.query(`SELECT id, name FROM iso_standards WHERE code = $1`, [code]);
    if (standard.length === 0) continue;
    const sid = standard[0].id;
    const auditCount = (await ds.query(`SELECT COUNT(*) as c FROM audits WHERE standard = $1`, [code]))[0].c;
    const programCount = (await ds.query(`SELECT COUNT(*) as c FROM audit_programs WHERE standard = $1`, [code]))[0].c;
    console.log(`${standard[0].name} (${code}): audits=${auditCount}, programs=${programCount}`);
  }
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
