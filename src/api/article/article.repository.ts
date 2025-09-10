import { Inject, Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ArticleEntity } from './entities/article.entity';

@Injectable()
export class ArticleRepository extends Repository<ArticleEntity> {
  constructor(@Inject('DATA_SOURCE') dataSource: DataSource) {
    super(ArticleEntity, dataSource.createEntityManager());
  }
}
