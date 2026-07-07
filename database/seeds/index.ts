import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../../backend/apps/api/src/database/ormconfig';
import { seedRolesPermissions } from './01-roles-permissions';
import { seedIsoStandards } from './02-iso-standards';
import { seedDemoData } from './03-demo-data';
import { seedNewModulesDemoData } from './04-new-modules-demo-data';

async function runSeeds() {
  const dataSource = new DataSource(dataSourceOptions);
  await dataSource.initialize();
  console.log('Database connected for seeding');

  await seedRolesPermissions(dataSource);
  await seedIsoStandards(dataSource);
  await seedDemoData(dataSource);
  await seedNewModulesDemoData(dataSource);

  await dataSource.destroy();
  console.log('Seeding complete');
}

runSeeds().catch(console.error);
