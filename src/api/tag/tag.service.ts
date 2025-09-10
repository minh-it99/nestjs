import { Injectable } from '@nestjs/common';
import { TagRepository } from './tag.repository';

@Injectable()
export class TagService {
  constructor(private readonly tagRepository: TagRepository) {}

  async findAll() {
    const tags = await this.tagRepository
      .createQueryBuilder('tag')
      .select('tag.tag')
      .getRawMany();

    return {
      tags: tags.map((t) => t.tag_tag),
    };
  }
}
