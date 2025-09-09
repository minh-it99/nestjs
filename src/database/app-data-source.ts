import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { UserEntity } from '../api/user/entities/user.entity';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  username: process.env.POSTGRES_USER || 'nestjs_user',
  password: process.env.POSTGRES_PASSWORD || 'nestjs_password',
  database: process.env.POSTGRES_DB || 'nestjs_db',
  entities: [
    // Import entity classes directly
    UserEntity
  ],
  synchronize: false,
  logging: true,
}); 