import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserRepository } from '../user/user.repository';
import { UserEntity } from '../user/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FollowsEntity } from './entities/follow.entity';
import { Repository } from 'typeorm';
import { FollowsRepository } from './follow.repository';

@Injectable()
export class ProfileService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly followsRepository: FollowsRepository,
  ) {}

  async findAllRelateByUserName(username: string, currentUser?: UserEntity) {
    const profileUser = await this.userRepository.findOne({
      where: { username },
    });

    if (!profileUser) {
      throw new NotFoundException('User not found');
    }

    const follows = await this.followsRepository.findOne({
      where: {
        followerId: currentUser?.id,
        followingId: profileUser.id,
      },
    });

    return {
      profile: {
        ...profileUser,
        following: follows ? true : false,
      },
    };
  }

  async follow(username: string, currentUser: UserEntity) {
    const profileUser = await this.userRepository.findOne({
      where: { username },
    });
    
    if (!profileUser) {
      throw new NotFoundException('User not found');
    }

    const follows = await this.followsRepository.findOne({
      where: {
        followerId: currentUser.id,
        followingId: profileUser.id,
      },
    });

    if (follows) {
      throw new BadRequestException('You are already following this user');
    }

    await this.followsRepository.save({
      followerId: currentUser.id,
      followingId: profileUser.id,
    });

    return {
      profile: {
        ...profileUser,
        following: true,
      },
    };
  }

  async unfollow(username: string, currentUser: UserEntity) {
    const profileUser = await this.userRepository.findOne({
      where: { username },
    });
    
    if (!profileUser) {
      throw new NotFoundException('User not found');
    }

    const follows = await this.followsRepository.findOne({
      where: {
        followerId: currentUser.id,
        followingId: profileUser.id,
      },
    });
    
    if (!follows) {
      throw new BadRequestException('You are not following this user');
    }

    await this.followsRepository.delete({
      followerId: currentUser.id,
      followingId: profileUser.id,
    });

    return {
      profile: {
        ...profileUser,
        following: false,
      },
    };
  }
}
