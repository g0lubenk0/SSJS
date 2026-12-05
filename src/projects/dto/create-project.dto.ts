import { IsString, Length } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @Length(3, 100)
  name: string;
}
