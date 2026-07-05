import { Module } from '@nestjs/common';
import { CommonModule } from '../../../common/common.module';
import { AuthorsBooksController } from './authors-books.controller';

@Module({
  imports: [CommonModule],
  controllers: [AuthorsBooksController],
})
export class AuthorsBooksModule {}
