import { IsNotEmpty, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignAuthorBookDto {
  @ApiProperty({ description: 'Author ID', example: 'a2be6727-c6b4-4726-9f6f-57ecff2a53ce' })
  @IsNotEmpty()
  @IsUUID()
  readonly authorId: string;

  @ApiProperty({ description: 'Book ID', example: 'aef25d66-093f-4aef-8917-89a6d9f66aac' })
  @IsNotEmpty()
  @IsUUID()
  readonly bookId: string;
}
