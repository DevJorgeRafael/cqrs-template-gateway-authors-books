import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags, ApiQuery } from '@nestjs/swagger';
import { CREATE_AUTHOR_EXAMPLE, UPDATE_AUTHOR_EXAMPLE } from '../examples/authors-examples';

export const AuthorsSwaggerDocs = () => applyDecorators(ApiTags('authors-books/authors'));

export const CreateAuthorDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Create a new author' }),
    ApiBody({ schema: { example: CREATE_AUTHOR_EXAMPLE } }),
    ApiOkResponse({ description: 'Author created successfully' }),
  );

export const UpdateAuthorDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Update an existing author' }),
    ApiBody({ schema: { example: UPDATE_AUTHOR_EXAMPLE } }),
    ApiOkResponse({ description: 'Author updated successfully' }),
  );

export const DeleteAuthorDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Delete an author by ID' }),
    ApiOkResponse({ description: 'Author deleted successfully' }),
  );

export const GetAuthorsDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get all authors (paginated & filtered)' }),
    ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' }),
    ApiQuery({ name: 'limit', required: false, type: Number, description: 'Limit per page (default: 10)' }),
    ApiQuery({ name: 'firstName', required: false, type: String, description: 'Search by first name' }),
    ApiQuery({ name: 'lastName', required: false, type: String, description: 'Search by last name' }),
    ApiQuery({ name: 'birthDate', required: false, type: String, description: 'Search by birth date (YYYY-MM-DD)' }),
    ApiOkResponse({ description: 'List of authors returned successfully' }),
  );

export const GetAuthorByIdDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get author by ID' }),
    ApiOkResponse({ description: 'Author returned successfully' }),
  );
