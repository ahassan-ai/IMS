import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';
async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  const refCols = await ds.query("SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE (table_name = 'checklist_templates' OR table_name = 'knowledge_articles') AND (column_name = 'standardId' OR column_name = 'standard')");
  for (const r of refCols) {
    console.log(r.table_name + '.' + r.column_name + ' (' + r.data_type + ') nullable=' + r.is_nullable);
  }
  const ctCount = (await ds.query("SELECT COUNT(*) as c FROM checklist_templates WHERE \"standardId\" IS NOT NULL"))[0].c;
  const kaCount = (await ds.query("SELECT COUNT(*) as c FROM knowledge_articles WHERE standard IS NOT NULL AND standard != ''"))[0].c;
  console.log('checklist_templates with standardId: ' + ctCount);
  console.log('knowledge_articles with standard: ' + kaCount);
  await ds.destroy();
}
main().catch(e => { console.error(e.message); process.exit(1); });
