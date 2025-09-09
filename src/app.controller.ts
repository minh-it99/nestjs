import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('sample')
  getSample(): any {
    return {
      message: 'This is a sample response',
      timestamp: new Date().toISOString(),
      status: 'success',
      data: {
        id: 1,
        name: 'Sample Item',
        description: 'This is a sample item for demonstration purposes.',
      },
    };
  }
}
