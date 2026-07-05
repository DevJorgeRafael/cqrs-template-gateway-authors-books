import { IsNotEmpty, IsOptional, IsString, IsDateString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAuthorDto {
  @ApiProperty({ description: 'First name', example: 'Gabriel' })
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  readonly firstName: string;

  @ApiProperty({ description: 'Last name', example: 'García Márquez' })
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  readonly lastName: string;

  @ApiProperty({ description: 'Birth date (YYYY-MM-DD)', example: '1927-03-06', required: false })
  @IsOptional()
  @IsDateString()
  readonly birthDate?: string;
}
