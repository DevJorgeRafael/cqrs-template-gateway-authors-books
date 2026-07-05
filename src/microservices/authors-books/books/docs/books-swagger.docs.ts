import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags, ApiQuery } from '@nestjs/swagger';
import { CREATE_BOOK_EXAMPLE, UPDATE_BOOK_EXAMPLE } from '../examples/books-examples';

export const BooksSwaggerDocs = () => applyDecorators(ApiTags('authors-books/books'));

export const CreateBookDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Create a new book' }),
    ApiBody({ schema: { example: CREATE_BOOK_EXAMPLE } }),
    ApiOkResponse({ description: 'Book created successfully' }),
  );

export const UpdateBookDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Update an existing book' }),
    ApiBody({ schema: { example: UPDATE_BOOK_EXAMPLE } }),
    ApiOkResponse({ description: 'Book updated successfully' }),
  );

export const DeleteBookDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Delete a book by ID' }),
    ApiOkResponse({ description: 'Book deleted successfully' }),
  );

export const GetBooksDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get all books (paginated & filtered)' }),
    ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' }),
    ApiQuery({ name: 'limit', required: false, type: Number, description: 'Limit per page (default: 10)' }),
    ApiQuery({ name: 'title', required: false, type: String, description: 'Search by title' }),
    ApiQuery({ name: 'isbn', required: false, type: String, description: 'Search by isbn' }),
    ApiQuery({ name: 'publishedYear', required: false, type: Number, description: 'Search by published year' }),
    ApiOkResponse({ description: 'List of books returned successfully' }),
  );

export const GetBookByIdDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get book by ID' }),
    ApiOkResponse({ description: 'Book returned successfully' }),
  );
