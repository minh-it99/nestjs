import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from './user.repository';
import { UserEntity } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { RegisterUserResponse } from './dto/register-user.response';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<RegisterUserResponse> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = {
      ...user,
      ...updateUserDto.user,
    };

    await this.userRepository.save(updatedUser);

    const payload = { sub: user.id, email: user.email };

    return {
      user: {
        email: user.email,
        username: user.username,
        token: await this.jwtService.signAsync(payload, {
          secret: process.env.JWT_SECRET,
        }),
      },
    };
  }

  async findById(id: string) {
    return this.userRepository.findOne({ where: { id: parseInt(id) } });
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
