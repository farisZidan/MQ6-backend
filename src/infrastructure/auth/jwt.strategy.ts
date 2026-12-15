// src/infrastructure/auth/jwt.strategy.ts
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(private readonly configService: ConfigService) {
    const secret = configService.getOrThrow<string>('JWT_SECRET');

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: any) {
    this.logger.debug(
      `[JwtStrategy] validate() called. Payload: ${JSON.stringify(payload)}`,
    );

    if (!payload || !payload.sub) {
      this.logger.error('[JwtStrategy] Payload tidak memiliki sub.');
      throw new UnauthorizedException('Token tidak valid.');
    }

    return { userId: payload.sub, username: payload.username };
  }
}
