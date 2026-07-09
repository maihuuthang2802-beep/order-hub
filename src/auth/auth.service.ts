import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private config: ConfigService, private jwtService: JwtService) {}

  async login(username: string, password: string): Promise<{ access_token: string; role: string }> {
    const users = this.config.get<Array<{ username: string; password: string; role: string }>>('auth.users') || [];
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const payload = { sub: user.username, username: user.username, role: user.role };
    return { access_token: this.jwtService.sign(payload), role: user.role };
  }
}
