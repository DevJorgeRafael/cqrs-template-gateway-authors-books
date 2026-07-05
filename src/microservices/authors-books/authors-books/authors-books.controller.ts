import { Body, Controller, Post, Delete, Param, ParseUUIDPipe, HttpStatus } from '@nestjs/common';
import { CommonService } from '../../../common/services/common.service';
import { TOPICS_AUTHORS_BOOKS_RELATION } from './utils/topics.util';
import { AssignAuthorBookDto } from './dto/assign-author-book.dto';
import {
  AuthorsBooksSwaggerDocs,
  AssignAuthorBookDocs,
  UnassignAuthorBookDocs,
} from './docs/authors-books-swagger.docs';

@Controller('authors-books/authors-books')
@AuthorsBooksSwaggerDocs()
export class AuthorsBooksController {
  constructor(private readonly commonService: CommonService) {}

  @Post()
  @AssignAuthorBookDocs()
  assignAuthorBook(@Body() body: AssignAuthorBookDto) {
    return this.commonService.request(TOPICS_AUTHORS_BOOKS_RELATION.ASSIGN_AUTHOR_BOOK, body, {
      defaultStatus: HttpStatus.CREATED,
    });
  }

  @Delete(':id')
  @UnassignAuthorBookDocs()
  unassignAuthorBook(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commonService.request(TOPICS_AUTHORS_BOOKS_RELATION.UNASSIGN_AUTHOR_BOOK, { id });
  }
}
