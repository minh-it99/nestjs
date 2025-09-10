import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserEntity } from '../user/entities/user.entity';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { AuthGuard } from 'src/common/guards/auth.guard';

@Controller('profiles')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get(':username')
  async findOne(
    @Param('username') username: string,
    @CurrentUser() user?: UserEntity,
  ) {
    return await this.profileService.findAllRelateByUserName(username, user);
  }

  @HttpCode(200)
  @Post(':username/follow')
  @UseGuards(AuthGuard)
  async follow(
    @Param('username') username: string,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.profileService.follow(username, user);
  }

  @HttpCode(200)
  @Delete(':username/follow')
  @UseGuards(AuthGuard)
  async unfollow(
    @Param('username') username: string,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.profileService.unfollow(username, user);
  }
}
