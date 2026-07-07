import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  const cols = await ds.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'audits' ORDER BY ordinal_position");
  console.log('audits columns:', cols.map((c: any) => c.column_name).join(', '));
  const refs = await ds.query("SELECT table_name, column_name FROM information_schema.columns WHERE column_name LIKE '%standard%' OR column_name LIKE '%standardId%'");
  console.log('standard references:');
  for (const r of refs) {
    console.log('  ' + r.table_name + '.' + r.column_name);
  }
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
