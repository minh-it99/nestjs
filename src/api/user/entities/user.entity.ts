import {Entity, PrimaryGeneratedColumn, Column} from 'typeorm';
import { IsEmail } from 'class-validator';
// import { ArticleEntity } from '../article/article.entity';

@Entity('user')
export class UserEntity {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;

  @Column()
  @IsEmail()
  email: string;

  @Column({default: ''})
  bio: string;

  @Column({default: ''})
  image: string;

  @Column({ select: false })
  password: string;
  

//   @ManyToMany(type => ArticleEntity)
//   @JoinTable()
//   favorites: ArticleEntity[];

//   @OneToMany(type => ArticleEntity, article => article.author)
//   articles: ArticleEntity[];
}