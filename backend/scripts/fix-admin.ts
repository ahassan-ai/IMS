import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as path from 'path';

async function fixAdmin() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || (() => { throw new Error('DB_PASSWORD environment variable is required'); })(),
    database: process.env.DB_DATABASE || 'ims_db',
    entities: [path.join(__dirname, '../dist/apps/api/**/*.entity.js')],
  });

  await dataSource.initialize();
  console.log('Connected');

  const roleRepo = dataSource.getRepository('Role');
  const userRepo = dataSource.getRepository('User');

  let user = await userRepo.findOne({ where: { email: 'admin@ims-system.com' }, relations: {
    roles: true
} });
  if (!user) {
    const seedPwd = process.env.SEED_DEMO_PASSWORD;
    if (!seedPwd || seedPwd.length < 8) {
      console.error('SEED_DEMO_PASSWORD environment variable is required (min 8 chars)');
      await dataSource.destroy();
      process.exit(1);
    }
    user = userRepo.create({
      email: 'admin@ims-system.com',
      passwordHash: await bcrypt.hash(seedPwd, 12),
      firstName: 'Temp',
      lastName: 'User',
    });
    await userRepo.save(user);
    console.log('Created admin user');
  } else {
    console.log('Admin user exists');
  }

  const adminRole = await roleRepo.findOne({ where: { slug: 'admin' } });
  if (!adminRole) {
    console.log('No admin role found - run npm run seed first');
    await dataSource.destroy();
    return;
  }

  if (!user.roles || !user.roles.some((r: any) => r.slug === 'admin')) {
    const qb = dataSource.createQueryBuilder();
    const insertResult = await qb
      .insert()
      .into('user_roles')
      .values({ usersId: user.id, rolesId: adminRole.id })
      .execute();
    console.log('Assigned admin role', insertResult);
  } else {
    console.log('Admin already has admin role');
  }

  await dataSource.destroy();
  console.log('Done');
}

fixAdmin().catch((err) => {
  console.error('Fix failed:', err.message);
  process.exit(1);
});
