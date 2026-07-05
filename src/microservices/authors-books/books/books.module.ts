import { Module } from '@nestjs/common';
import { CommonModule } from '../../../common/common.module';
import { BooksController } from './books.controller';

@Module({
  imports: [CommonModule],
  controllers: [BooksController],
})
export class BooksModule {}
