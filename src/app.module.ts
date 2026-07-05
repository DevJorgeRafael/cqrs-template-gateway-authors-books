import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CommonModule } from './common/common.module';
import { AuthorsModule } from './microservices/authors-books/authors/authors.module';
import { BooksModule } from './microservices/authors-books/books/books.module';
import { AuthorsBooksModule } from './microservices/authors-books/authors-books/authors-books.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CommonModule,
    AuthorsModule,
    BooksModule,
    AuthorsBooksModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }

