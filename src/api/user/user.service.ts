import { Injectable } from '@nestjs/common';
import { UserRepository } from './user.repository';
import { UserEntity } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}


  async findAll(): Promise<UserEntity[]> {
    const users = await this.userRepository.find();
    return users;
  }

  async findById(id: string) {
    return this.userRepository.findOne({ where: { id: parseInt(id) } });
  }


  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
