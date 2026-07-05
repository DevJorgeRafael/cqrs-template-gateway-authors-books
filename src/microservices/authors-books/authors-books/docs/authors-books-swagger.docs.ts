import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ASSIGN_AUTHOR_BOOK_EXAMPLE } from '../examples/authors-books-examples';

export const AuthorsBooksSwaggerDocs = () => applyDecorators(ApiTags('authors-books/authors-books'));

export const AssignAuthorBookDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Assign an author to a book' }),
    ApiBody({ schema: { example: ASSIGN_AUTHOR_BOOK_EXAMPLE } }),
    ApiOkResponse({ description: 'Author assigned to book successfully' }),
  );

export const UnassignAuthorBookDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Unassign an author from a book by assignment ID' }),
    ApiOkResponse({ description: 'Author unassigned from book successfully' }),
  );
