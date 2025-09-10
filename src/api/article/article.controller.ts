import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  UseGuards,
  Put,
  Query,
} from '@nestjs/common';
import { ArticleService } from './article.service';
import {
  CreateArticleDto,
  CreateCommentDto,
  EditArticleDto,
} from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserEntity } from '../user/entities/user.entity';
import { QueryFilterArticleDto } from './dto/query-filter-article.dto';

@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Get(['', 'feed'])
  async getAll(@Query() query: QueryFilterArticleDto) {
    return await this.articleService.getAll(query);
  }

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Get(':slug')
  async get(@Param('slug') slug: string) {
    return await this.articleService.get(slug);
  }

  @UseGuards(AuthGuard)
  @HttpCode(201)
  @Post()
  async create(
    @Body() createArticleDto: CreateArticleDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.articleService.create(createArticleDto, user);
  }

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Put(':slug')
  async update(
    @Param('slug') slug: string,
    @Body() editArticleDto: EditArticleDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.articleService.update(slug, editArticleDto, user);
  }

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Get(':slug/comments')
  async getComments(@Param('slug') slug: string) {
    return await this.articleService.getComments(slug);
  }

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Post(':slug/comments')
  async createComment(
    @Param('slug') slug: string,
    @Body() createCommentDto: CreateCommentDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.articleService.createComment(
      slug,
      createCommentDto,
      user,
    );
  }

  @UseGuards(AuthGuard)
  @HttpCode(200)
  @Delete(':slug/comments/:id')
  async deleteComment(
    @Param('slug') slug: string,
    @Param('id') id: number,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.articleService.deleteComment(slug, id, user);
  }
}
