import {
  Injectable,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { UserService } from '../../api/user/user.service';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    // Nếu không có token, cho phép truy cập nhưng không set user
    if (!token) {
      request.user = null;
      return true;
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });

      if (payload.sub) {
        const user = await this.userService.findById(payload.sub);
        if (user) {
          request.user = user;
        } else {
          request.user = null;
        }
      } else {
        request.user = null;
      }

      return true;
    } catch (error) {
      // Nếu token invalid, vẫn cho phép truy cập nhưng user = null
      request.user = null;
      return true;
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Token' ? token : undefined;
  }
} 