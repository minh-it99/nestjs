import { Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterUserDto } from './dto/register-user.dto';
import { UserRepository } from './user.repository';
import { LoginDto } from './dto/login-user.dto';
import { JwtService } from '@nestjs/jwt';
import { UserEntity } from './entities/user.entity';
import { LoginUserResponse } from './dto/login-user.response';
import { RegisterUserResponse } from './dto/register-user.response';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterUserDto): Promise<RegisterUserResponse> {
    const { email, username, password } = registerDto.user;
    const user = this.userRepository.create({ email, username, password });
    await this.userRepository.save(user);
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

  async signIn(loginDto: LoginDto): Promise<LoginUserResponse> {
    const { email, password } = loginDto.user;
    const user = await this.userRepository.findOne({ where: { email: email } });
    if (user?.password !== password) {
      throw new UnauthorizedException();
    }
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
}
