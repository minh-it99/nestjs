import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateArticleDto,
  CreateCommentDto,
  EditArticleDto,
} from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ArticleRepository } from './article.repository';
import { UserEntity } from '../user/entities/user.entity';
import slugify from 'slugify';
import { CommentRepository } from './comment.repository';
import { QueryFilterArticleDto } from './dto/query-filter-article.dto';
import { TagRepository } from '../tag/tag.repository';

@Injectable()
export class ArticleService {
  constructor(
    private readonly articleRepository: ArticleRepository,
    private readonly commentRepository: CommentRepository,
    private readonly tagRepository: TagRepository,
  ) {}

  async getAll(query: QueryFilterArticleDto) {
    const { limit, offset, tag, author, favorited } = query;

    const queryBuilder = this.articleRepository.createQueryBuilder('article');
    queryBuilder.leftJoin('article.author', 'author');
    queryBuilder.addSelect(['author.username']);

    if (tag) {
      queryBuilder.where('article.tagList LIKE :tag', { tag: `%${tag}%` });
    }
    
    if (author) {
      queryBuilder.where('article.author = :author', { author });
    }

    if (favorited) {
      queryBuilder.where('article.favorited = :favorited', { favorited });
    }

    const countArticles = await queryBuilder.getCount();

    if (limit) {
      queryBuilder.limit(limit);
    }

    if (offset) {
      queryBuilder.offset(offset);
    }

    const articles = await queryBuilder.getMany();

    return {
      articles,
      articlesCount: countArticles,
    };
  }

  async get(slug: string) {
    const article = await this.articleRepository.findOne({
      where: {
        slug,
      },
      relations: {
        author: true,
      },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return {
      article,
    };
  }

  async update(slug: string, editArticleDto: EditArticleDto, user: UserEntity) {
    const article = await this.articleRepository.findOne({
      where: {
        slug: slug,
      },
      relations: {
        author: true,
      },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    if (article.author.id !== user.id) {
      throw new ForbiddenException('You are not the author of this article');
    }

    const updatedArticle = {
      ...article,
      ...editArticleDto.article,
    };

    await this.articleRepository.save(updatedArticle);

    return {
      article: updatedArticle,
    };
  }

  async create(createArticleDto: CreateArticleDto, user: UserEntity) {
    const articleEntity = {
      ...createArticleDto.article,
      author: user,
      comments: [],
      slug: slugify(createArticleDto.article.title, {
        lower: true,
        strict: true,
      }),
    };

    const article = await this.articleRepository.save(articleEntity);

    createArticleDto.article.tagList.map(async (tag) => {
      await this.tagRepository.save({
        tag
      });
    });

    return {
      article,
    };
  }

  async getComments(slug: string): Promise<{
    comments: {
      id: number;
      body: string;
      author: {
        username: string;
      };
    }[];
  }> {
    const commentsWithArticle = await this.commentRepository.find({
      where: {
        article: { slug },
      },
      relations: {
        article: {
          author: true,
        },
      },
    });

    const formattedComments = commentsWithArticle.map((comment) => ({
      id: comment.id,
      body: comment.body,
      author: {
        username: comment.article.author.username,
      },
    }));

    return {
      comments: formattedComments,
    };
  }

  async createComment(
    slug: string,
    createCommentDto: CreateCommentDto,
    user: UserEntity,
  ) {
    const article = await this.articleRepository.findOne({
      where: {
        slug,
      },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const comment = {
      ...createCommentDto.comment,
      article: article,
    };

    const savedComment = await this.commentRepository.save(comment);

    return {
      comment: savedComment,
    };
  }

  async deleteComment(slug: string, id: number, user: UserEntity) {
    const comment = await this.commentRepository.findOne({
      where: {
        id,
        article: { slug },
      },
      relations: {
        article: {
          author: true,
        },
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.article.author.id !== user.id) {
      throw new ForbiddenException('You are not the author of this comment');
    }

    await this.commentRepository.delete(id);

    return {
      comment: null,
    };
  }
}
