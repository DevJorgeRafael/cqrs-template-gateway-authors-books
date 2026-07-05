import { Module } from '@nestjs/common';
import { CommonModule } from '../../../common/common.module';
import { AuthorsController } from './authors.controller';

@Module({
  imports: [CommonModule],
  controllers: [AuthorsController],
})
export class AuthorsModule {}
