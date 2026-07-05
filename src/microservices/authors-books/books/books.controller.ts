import { Body, Controller, Post, Put, Delete, Get, Query, Param, ParseUUIDPipe, HttpStatus } from '@nestjs/common';
import { CommonService } from '../../../common/services/common.service';
import { TOPICS_BOOKS } from './utils/topics.util';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import {
  BooksSwaggerDocs,
  CreateBookDocs,
  UpdateBookDocs,
  DeleteBookDocs,
  GetBooksDocs,
  GetBookByIdDocs,
} from './docs/books-swagger.docs';

@Controller('authors-books/books')
@BooksSwaggerDocs()
export class BooksController {
  constructor(private readonly commonService: CommonService) {}

  @Post()
  @CreateBookDocs()
  createBook(@Body() body: CreateBookDto) {
    return this.commonService.request(TOPICS_BOOKS.CREATE_BOOK, body, { defaultStatus: HttpStatus.CREATED });
  }

  @Put(':id')
  @UpdateBookDocs()
  updateBook(@Param('id', new ParseUUIDPipe()) id: string, @Body() body: UpdateBookDto) {
    return this.commonService.request(TOPICS_BOOKS.UPDATE_BOOK, {
      ...body,
      id,
    });
  }

  @Delete(':id')
  @DeleteBookDocs()
  deleteBook(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commonService.request(TOPICS_BOOKS.DELETE_BOOK, { id });
  }

  @Get()
  @GetBooksDocs()
  getBooks(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('title') title?: string,
    @Query('isbn') isbn?: string,
    @Query('publishedYear') publishedYear?: number,
  ) {
    const pageVal = page ? Number(page) : 1;
    const limitVal = limit ? Number(limit) : 10;
    const publishedYearVal = publishedYear ? Number(publishedYear) : undefined;
    return this.commonService.request(TOPICS_BOOKS.GET_ALL_BOOKS, {
      page: pageVal,
      limit: limitVal,
      title,
      isbn,
      publishedYear: publishedYearVal,
    });
  }

  @Get(':id')
  @GetBookByIdDocs()
  getBookById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commonService.request(TOPICS_BOOKS.GET_BOOK, { id });
  }
}
