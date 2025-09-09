import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { UserEntity } from '../api/user/entities/user.entity';
import { ArticleEntity } from '../api/article/entities/article.entity';
import { CommentEntity } from '../api/article/entities/comment.entity';
import { FollowsEntity } from '../api/profile/entities/follow.entity';
import { TagEntity } from '../api/tag/entities/tag.entity';

config();

export const MigrationDataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  username: process.env.POSTGRES_USER || 'nestjs_user',
  password: process.env.POSTGRES_PASSWORD || 'nestjs_password',
  database: process.env.POSTGRES_DB || 'nestjs_db',
  entities: [
    ArticleEntity,
    CommentEntity,
    UserEntity,
    FollowsEntity,
    TagEntity,
  ],
  migrations: ['src/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: true,
});
