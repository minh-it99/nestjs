import { Inject, Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { CommentEntity } from './entities/comment.entity';

@Injectable()
export class CommentRepository extends Repository<CommentEntity> {
  constructor(@Inject('DATA_SOURCE') dataSource: DataSource) {
    super(CommentEntity, dataSource.createEntityManager());
  }
}
