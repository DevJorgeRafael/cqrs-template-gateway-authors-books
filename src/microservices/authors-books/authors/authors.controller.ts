import { Body, Controller, Post, Put, Delete, Get, Query, Param, ParseUUIDPipe, HttpStatus } from '@nestjs/common';
import { CommonService } from '../../../common/services/common.service';
import { TOPICS_AUTHORS } from './utils/topics.util';
import { CreateAuthorDto } from './dto/create-author.dto';
import { UpdateAuthorDto } from './dto/update-author.dto';
import {
  AuthorsSwaggerDocs,
  CreateAuthorDocs,
  UpdateAuthorDocs,
  DeleteAuthorDocs,
  GetAuthorsDocs,
  GetAuthorByIdDocs,
} from './docs/authors-swagger.docs';

@Controller('authors-books/authors')
@AuthorsSwaggerDocs()
export class AuthorsController {
  constructor(private readonly commonService: CommonService) {}

  @Post()
  @CreateAuthorDocs()
  createAuthor(@Body() body: CreateAuthorDto) {
    return this.commonService.request(TOPICS_AUTHORS.CREATE_AUTHOR, body, { defaultStatus: HttpStatus.CREATED });
  }

  @Put(':id')
  @UpdateAuthorDocs()
  updateAuthor(@Param('id', new ParseUUIDPipe()) id: string, @Body() body: UpdateAuthorDto) {
    return this.commonService.request(TOPICS_AUTHORS.UPDATE_AUTHOR, {
      ...body,
      id,
    });
  }

  @Delete(':id')
  @DeleteAuthorDocs()
  deleteAuthor(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commonService.request(TOPICS_AUTHORS.DELETE_AUTHOR, { id });
  }

  @Get()
  @GetAuthorsDocs()
  getAuthors(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('firstName') firstName?: string,
    @Query('lastName') lastName?: string,
    @Query('birthDate') birthDate?: string,
  ) {
    const pageVal = page ? Number(page) : 1;
    const limitVal = limit ? Number(limit) : 10;
    return this.commonService.request(TOPICS_AUTHORS.GET_ALL_AUTHORS, {
      page: pageVal,
      limit: limitVal,
      firstName,
      lastName,
      birthDate,
    });
  }

  @Get(':id')
  @GetAuthorByIdDocs()
  getAuthorById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commonService.request(TOPICS_AUTHORS.GET_AUTHOR, { id });
  }
}
