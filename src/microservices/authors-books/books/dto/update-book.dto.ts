import { IsOptional, IsString, IsInt, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateBookDto {
  @ApiProperty({ description: 'Book title', example: 'One Hundred Years of Solitude', required: false })
  @IsOptional()
  @IsString()
  @MinLength(3)
  readonly title?: string;

  @ApiProperty({ description: 'ISBN code (10-13 characters)', example: '9780307474728', required: false })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(13)
  readonly isbn?: string;

  @ApiProperty({ description: 'Published year', example: 1967, required: false })
  @IsOptional()
  @IsInt()
  readonly publishedYear?: number;
}
