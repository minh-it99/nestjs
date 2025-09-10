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
import { UserRepository } from '../user/user.repository';
import { Request } from 'express';

@Injectable()
export class ArticleService {
  constructor(
    private readonly articleRepository: ArticleRepository,
    private readonly commentRepository: CommentRepository,
    private readonly tagRepository: TagRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async getAll(
    req: Request,
    query: QueryFilterArticleDto,
    currentUser?: UserEntity,
  ) {
    const { limit, offset, tag, author, favorited } = query;

    const queryBuilder = this.articleRepository.createQueryBuilder('article');
    queryBuilder.leftJoin('article.author', 'author');
    queryBuilder.addSelect(['author.username', 'author.id']);

    if (currentUser) {
      queryBuilder.leftJoin(
        'user_favorites_article',
        'favorite',
        'favorite.articleId = article.id AND favorite.userId = :userId',
        { userId: currentUser.id },
      );
      queryBuilder.addSelect(
        'CASE WHEN favorite.userId IS NOT NULL THEN true ELSE false END',
        'favorited',
      );
    }

    // Handle feed logic first
    const currentPath = req.path;
    const isFeed = currentPath.includes('/feed');

    if (isFeed && currentUser) {
      queryBuilder
        .where('author.id = :userId', { userId: currentUser.id })
        .orWhere('favorite.userId = :userId', { userId: currentUser.id });
    } else {
      // Handle other filters
      let whereConditions: string[] = [];
      let parameters: any = {};

      if (tag) {
        whereConditions.push('article.tagList LIKE :tag');
        parameters.tag = `%${tag}%`;
      }

      if (author) {
        whereConditions.push('author.username = :author');
        parameters.author = author;
      }

      if (favorited) {
        // value is username của user đã favorite
        queryBuilder.innerJoin(
          'user_favorites_article',
          'user_fav',
          'user_fav.articleId = article.id',
        );
        queryBuilder.innerJoin(
          'user',
          'fav_user',
          'fav_user.id = user_fav.userId AND fav_user.username = :favorited',
        );
        parameters.favorited = favorited;
      }

      // Apply where conditions với AND
      if (whereConditions.length > 0) {
        queryBuilder.where(whereConditions.join(' AND '), parameters);
      }
    }

    const countArticles = await queryBuilder.getCount();

    if (limit) {
      queryBuilder.limit(limit);
    }

    if (offset) {
      queryBuilder.offset(offset);
    }

    queryBuilder.orderBy('article.created', 'DESC');

    let articles;

    if (currentUser) {
      const rawResults = await queryBuilder.getRawAndEntities();
      articles = rawResults.entities.map((article, index) => ({
        ...article,
        favorited:
          rawResults.raw[index].favorited === '1' ||
          rawResults.raw[index].favorited === true,
      }));
    } else {
      articles = await queryBuilder.getMany();
      // Thêm favorited = false cho các article khi không có user
      articles = articles.map((article) => ({
        ...article,
        favorited: false,
      }));
    }

    return {
      articles,
      articlesCount: countArticles,
    };
  }

  async get(slug: string, currentUser?: UserEntity) {
    const queryBuilder = this.articleRepository.createQueryBuilder('article');
    queryBuilder.leftJoinAndSelect('article.author', 'author');
    queryBuilder.where('article.slug = :slug', { slug });

    if (currentUser) {
      queryBuilder.leftJoin(
        'user_favorites_article',
        'favorite',
        'favorite.articleId = article.id AND favorite.userId = :userId',
        { userId: currentUser.id },
      );
      queryBuilder.addSelect(
        'CASE WHEN favorite.userId IS NOT NULL THEN true ELSE false END',
        'favorited',
      );

      queryBuilder.leftJoin(
        'follows',
        'follow',
        'follow.followingId = article.authorId AND follow.followerId = :userId',
        { userId: currentUser.id },
      );
      queryBuilder.addSelect(
        'CASE WHEN follow.followerId IS NOT NULL THEN true ELSE false END',
        'following',
      );
    }

    let article;

    if (currentUser) {
      const rawResult = await queryBuilder.getRawAndEntities();
      if (!rawResult.entities[0]) {
        throw new NotFoundException('Article not found');
      }
      article = {
        ...rawResult.entities[0],
        favorited:
          rawResult.raw[0].favorited === '1' ||
          rawResult.raw[0].favorited === true,
        author: {
          ...rawResult.entities[0].author,
          following:
            rawResult.raw[0].following === '1' ||
            rawResult.raw[0].following === true,
        },
      };
    } else {
      article = await queryBuilder.getOne();
      if (!article) {
        throw new NotFoundException('Article not found');
      }
      article = {
        ...article,
        favorited: false,
      };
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
        tag,
      });
    });

    return {
      article,
    };
  }

  async getComments(
    slug: string,
    user?: UserEntity,
  ): Promise<{
    comments: {
      id: number;
      body: string;
      author: {
        username: string | undefined;
      };
      created: Date;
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

    const formattedComments = commentsWithArticle.map(async (comment) => {
      const author = await this.userRepository.findOne({
        select: ['username'],
        where: {
          id: comment.authorId,
        },
      });

      return {
        id: comment.id,
        body: comment.body,
        author: {
          username: author?.username || comment.article.author.username,
        },
        created: comment.created,
      };
    });

    const comments = await Promise.all(formattedComments);

    return {
      comments,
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
      authorId: user.id,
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

    if (comment.authorId !== user.id) {
      throw new ForbiddenException('You are not the author of this comment');
    }

    await this.commentRepository.delete(id);

    return {
      comment: null,
    };
  }

  async favorite(slug: string, user: UserEntity) {
    const article = await this.articleRepository.findOne({
      where: {
        slug,
      },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const userWithFavorites = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['favorites'],
    });

    if (!userWithFavorites) {
      throw new NotFoundException('User not found');
    }

    const alreadyFavorited = userWithFavorites.favorites.some(
      (fav) => fav.id === article.id,
    );

    if (alreadyFavorited) {
      throw new ForbiddenException('Article already favorited');
    }

    article.favoriteCount++;
    userWithFavorites.favorites.push(article);

    await Promise.all([
      this.articleRepository.save(article),
      this.userRepository.save(userWithFavorites),
    ]);

    return {
      article,
    };
  }

  async unfavorite(slug: string, user: UserEntity) {
    const article = await this.articleRepository.findOne({
      where: {
        slug,
      },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const userWithFavorites = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['favorites'],
    });

    if (!userWithFavorites) {
      throw new NotFoundException('User not found');
    }

    const favoriteIndex = userWithFavorites.favorites.findIndex(
      (fav) => fav.id === article.id,
    );

    if (favoriteIndex === -1) {
      throw new ForbiddenException('Article not favorited yet');
    }

    article.favoriteCount = Math.max(0, article.favoriteCount - 1);
    userWithFavorites.favorites.splice(favoriteIndex, 1);

    await Promise.all([
      this.articleRepository.save(article),
      this.userRepository.save(userWithFavorites),
    ]);

    return {
      article,
    };
  }
}
