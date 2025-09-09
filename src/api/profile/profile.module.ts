import { Module } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';
import { UserModule } from '../user/user.module';
import { AuthGuard } from '../../common/guards/auth.guard';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowsEntity } from './entities/follow.entity';
import { UserEntity } from '../user/entities/user.entity';
import { FollowsRepository } from './follow.repository';

@Module({
  imports: [
    UserModule,
  ],
  controllers: [ProfileController],
  providers: [ProfileService, AuthGuard, FollowsRepository],
  exports: [ProfileService],
})
export class ProfileModule {}
