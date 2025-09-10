import { Module } from '@nestjs/common';
import { ArticleService } from './article.service';
import { ArticleController } from './article.controller';
import { ArticleRepository } from './article.repository';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { UserModule } from '../user/user.module';
import { CommentRepository } from './comment.repository';
import { TagModule } from '../tag/tag.module';

@Module({
  imports: [UserModule, TagModule],
  controllers: [ArticleController],
  providers: [ArticleService, ArticleRepository, AuthGuard, CommentRepository],
})
export class ArticleModule {}
