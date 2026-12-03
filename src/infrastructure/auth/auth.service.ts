import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'crypto';
import { IAuthService } from '../../application/ports/auth.service.port';
import { Admin } from '../../domain/entities/admin.entity';

@Injectable()
export class AuthService implements IAuthService {
  private readonly adminUser: Admin;

  constructor(private readonly jwtService: JwtService) {
    const passwordHash = this.resolvePasswordHash();

    this.adminUser = new Admin(
      'admin-01',
      process.env.ADMIN_USERNAME || 'Atmin',
      passwordHash,
    );
  }

  private resolvePasswordHash(): string {
    // Priority: ADMIN_PASSWORD_HASH (64-char hex SHA-256) > ADMIN_PASSWORD (plain, will be hashed)
    const explicitHash = process.env.ADMIN_PASSWORD_HASH?.trim();
    if (explicitHash && explicitHash.length === 64 && /^[a-f0-9]{64}$/i.test(explicitHash)) {
      return explicitHash.toLowerCase();
    }

    const plain = process.env.ADMIN_PASSWORD?.trim();
    if (plain) {
      return this.hashPassword(plain);
    }

    // Default fallback hash for 'admin123' (for dev only)
    return this.hashPassword('admin123');
  }

  private hashPassword(plain: string): string {
    return createHash('sha256').update(plain).digest('hex');
  }

  async validateCredentials(
    username: string,
    pass: string,
  ): Promise<Admin | null> {
    if (username !== this.adminUser.username) return null;

    const inputHash = this.hashPassword(pass);
    if (inputHash !== this.adminUser.passwordHash) return null;

    return this.adminUser;
  }

  async generateToken(admin: Admin): Promise<string> {
    const payload = { sub: admin.id, username: admin.username };
    return this.jwtService.signAsync(payload);
  }
}