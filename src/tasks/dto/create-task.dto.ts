import { IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @Length(3, 100)
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @Min(1)
  @Max(5)
  priority: number;

  @IsInt()
  @Min(1)
  projectId: number;
}
