import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config();

export const MigrationDataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  username: process.env.POSTGRES_USER || 'nestjs_user',
  password: process.env.POSTGRES_PASSWORD || 'nestjs_password',
  database: process.env.POSTGRES_DB || 'nestjs_db',
  entities: [
    'src/api/**/*.entity{.ts}'
  ],
  migrations: ['src/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: true,
}); 