import { Inject, Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { FollowsEntity } from './entities/follow.entity';

@Injectable()
export class FollowsRepository extends Repository<FollowsEntity> {
  constructor(@Inject('DATA_SOURCE') dataSource: DataSource) {
    super(FollowsEntity, dataSource.createEntityManager());
  }
}
