import { Inject, Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';

@Injectable()
export class UserRepository extends Repository<UserEntity> {
    constructor(@Inject('DATA_SOURCE') dataSource: DataSource) {
        super(UserEntity, dataSource.createEntityManager());
    }
}