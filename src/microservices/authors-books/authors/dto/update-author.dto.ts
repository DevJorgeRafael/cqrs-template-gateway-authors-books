import { IsOptional, IsString, IsDateString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateAuthorDto {
  @ApiProperty({ description: 'First name', example: 'Gabriel', required: false })
  @IsOptional()
  @IsString()
  @MinLength(3)
  readonly firstName?: string;

  @ApiProperty({ description: 'Last name', example: 'García Márquez', required: false })
  @IsOptional()
  @IsString()
  @MinLength(3)
  readonly lastName?: string;

  @ApiProperty({ description: 'Birth date (YYYY-MM-DD)', example: '1927-03-06', required: false })
  @IsOptional()
  @IsDateString()
  readonly birthDate?: string;
}
