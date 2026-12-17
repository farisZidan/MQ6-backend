import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, catchError, tap, throwError } from 'rxjs';

@Injectable()
export class HttpRequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const startedAt = Date.now();
    const method = request.method;
    const url = request.originalUrl || request.url;

    return next.handle().pipe(
      tap(() => {
        this.logger.log(
          `${method} ${url} ${response.statusCode} ${Date.now() - startedAt}ms`,
        );
      }),
      catchError((error) => {
        const statusCode = error?.status || response.statusCode || 500;
        this.logger.error(
          `${method} ${url} ${statusCode} ${Date.now() - startedAt}ms`,
        );
        return throwError(() => error);
      }),
    );
  }
}
