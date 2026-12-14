import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { AuthResponse, LoginRequest, RegisterRequest } from './dto/models';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() request: RegisterRequest): Promise<AuthResponse> {
    return this.authService.register(request);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() request: LoginRequest): Promise<AuthResponse> {
    return this.authService.login(request);
  }
}
