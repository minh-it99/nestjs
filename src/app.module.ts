import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './api/user/user.module';
import { TagModule } from './api/tag/tag.module';
import { ArticleModule } from './api/article/article.module';
import { ProfileModule } from './api/profile/profile.module';
import { SharedModule } from './api/shared/shared.module';
import { TagModule } from './api/tag/tag.module';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    UserModule,
    TagModule,
    SharedModule,
    ProfileModule,
    ArticleModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
