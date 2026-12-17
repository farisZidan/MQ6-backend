import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { InvalidCredentialsFilter } from './presentation/http/filters/invalid-credentials.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new InvalidCredentialsFilter());

  // 1. Konfigurasi CORS (Cross-Origin Resource Sharing)
  app.enableCors({
    // Gunakan fungsi agar mendukung credentials (cookie/token) tanpa memblokir browser.
    // Ini mengizinkan semua origin, TAPI mengembalikan origin asli pemanggil (bukan '*')
    origin: (origin: string | undefined, callback: (err: Error | null, origin?: string | boolean) => void) => {
      // Izinkan request tanpa origin (seperti Postman/curl)
      if (!origin) return callback(null, true);
      // Izinkan semua origin yang masuk
      return callback(null, true);
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // 2. Wajib diaktifkan agar class-validator (DTO) bekerja, misal untuk LoginDto
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Otomatis buang field yang tidak ada di DTO
      forbidNonWhitelisted: true, // Lempar error jika ada field asing
      transform: true, // Otomatis ubah tipe data (misal string ke number di query param)
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('MQ6 IoT API')
    .setDescription('API monitoring dan kontrol perangkat LPG MQ6')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  // 3. Jalankan server
  await app.listen(3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
void bootstrap();
