import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';

export function createDataSourceOptions(config?: ConfigService): DataSourceOptions {
  return {
    type: 'postgres',
    host: config?.get<string>('DB_HOST') || process.env.DB_HOST || 'localhost',
    port: config?.get<number>('DB_PORT') || parseInt(process.env.DB_PORT ?? '5432', 10) || 5432,
    username: config?.get<string>('DB_USERNAME') || process.env.DB_USERNAME || 'postgres',
    password: (() => {
      const pw = config?.get<string>('DB_PASSWORD') || process.env.DB_PASSWORD;
      if (!pw) throw new Error('DB_PASSWORD is required');
      return pw;
    })(),
    database: config?.get<string>('DB_DATABASE') || process.env.DB_DATABASE || 'ims_db',
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/migrations/*{.ts,.js}'],
    synchronize: process.env.NODE_ENV === 'production' ? false : (process.env.DB_SYNCHRONIZE === 'true'),
    logging: process.env.DB_LOGGING === 'true',
  };
}

export const dataSourceOptions: DataSourceOptions = createDataSourceOptions();

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;
