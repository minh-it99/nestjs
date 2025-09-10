export class UpdateUserDto {
  user: {
    imageUrl: string;
    username: string;
    bio: string;
    email: string;
    password: string;
  };
}
