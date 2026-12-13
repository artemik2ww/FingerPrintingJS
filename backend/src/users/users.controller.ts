import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import type { UserRecord } from '../shared/database/models';
import type { DeleteResponse, ScanRequest, ScanResponse } from './dto/models';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getAll(): Promise<UserRecord[]> {
    return this.usersService.getAll();
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<UserRecord> {
    return this.usersService.getByIdOrVisitorId(id);
  }

  @Post('scan')
  @HttpCode(HttpStatus.OK)
  saveScan(@Body() request: ScanRequest): Promise<ScanResponse> {
    return this.usersService.saveScan(request);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<DeleteResponse> {
    return this.usersService.delete(id);
  }
}
