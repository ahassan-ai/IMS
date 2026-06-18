import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';

async function check() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  for (const t of ['departments', 'users', 'audits', 'findings', 'ncrs', 'capa_records']) {
    const r = await ds.query(`SELECT COUNT(*)::int as cnt FROM "${t}"`);
    console.log(`${t}: ${r[0].cnt}`);
  }
  await ds.destroy();
}
check().catch(e => { console.error(e); process.exit(1); });
