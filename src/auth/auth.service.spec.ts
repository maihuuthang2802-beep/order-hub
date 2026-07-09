import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  const config = { get: jest.fn() };
  const jwtService = { sign: jest.fn().mockReturnValue('token123') };

  beforeEach(async () => {
    config.get.mockImplementation((key: string) => {
      if (key === 'auth.users') return [{ username: 'admin', password: 'pass', role: 'admin' }];
      return null;
    });
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: ConfigService, useValue: config },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('returns token for valid credentials', async () => {
    const result = await service.login('admin', 'pass');
    expect(result.access_token).toBe('token123');
    expect(result.role).toBe('admin');
  });

  it('throws for invalid credentials', async () => {
    await expect(service.login('admin', 'wrong')).rejects.toThrow();
  });
});
