import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../apps/api/src/database/ormconfig';

async function main() {
  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();

  const tables = ['report_schedules', 'report_definitions', 'report_executions', 'workflow_definitions', 'workflow_instances', 'workflow_stages', 'workflow_transitions', 'workflow_history', 'knowledge_articles', 'approval_matrices', 'approval_matrix_levels', 'approval_matrix_rules', 'approval_matrix_approvers'];
  for (const name of tables) {
    const exists = (await ds.query(`SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = '${name}')`))[0].exists;
    console.log(`${name}: ${exists}`);
  }

  await ds.destroy();
}

main().catch((err) => {
  console.error('Script failed:', err.message);
  process.exit(1);
});
