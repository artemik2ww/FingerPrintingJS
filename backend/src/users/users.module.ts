import { Module } from '@nestjs/common';
import { DatabaseService } from '../shared/database/database.service';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService, DatabaseService],
})
export class UsersModule {}
