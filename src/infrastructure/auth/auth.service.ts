import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { IAuthService } from '../../application/ports/auth.service.port';
import { Admin } from '../../domain/entities/admin.entity';

@Injectable()
export class AuthService implements IAuthService {
  private readonly adminUser: Admin;

  constructor(private readonly jwtService: JwtService) {
    // Untuk MVP satu admin, kita ambil dari .env
    // Idealnya simpan ke DB, tapi ini lebih simpel untuk P1 awal
    const passwordHash = this.resolvePasswordHash();

    this.adminUser = new Admin(
      'admin-01',
      process.env.ADMIN_USERNAME || 'Atmin',
      passwordHash,
    );
  }

  private resolvePasswordHash(): string {
    const b64 = process.env.ADMIN_PASSWORD_HASH_B64?.trim();
    if (b64) {
      return Buffer.from(b64, 'base64').toString('utf8').trim();
    }

    return process.env.ADMIN_PASSWORD_HASH?.trim() || '';
  }

  async validateCredentials(
    username: string,
    pass: string,
  ): Promise<Admin | null> {
    if (username !== this.adminUser.username) return null;

    const isMatch = await bcrypt.compare(pass, this.adminUser.passwordHash);
    if (!isMatch) return null;

    return this.adminUser;
  }

  async generateToken(admin: Admin): Promise<string> {
    const payload = { sub: admin.id, username: admin.username };
    return this.jwtService.signAsync(payload);
  }
}
