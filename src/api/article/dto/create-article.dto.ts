export class CreateArticleDto {
  article: {
    title: string;
    description: string;
    body: string;
    tagList: string[];
  };
}

export class EditArticleDto {
  article: {
    title?: string;
    description?: string;
    body?: string;
  };
}

export class CreateCommentDto {
  comment: {
    body: string;
  };
}
