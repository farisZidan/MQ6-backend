# Maintenance Guide: MQ6 Backend

## 1. Architecture Overview
This application follows Clean Architecture and Domain-Driven Design (DDD) principles:
- **Domain Layer**: Core business logic, entities, and domain services. Zero framework/ORM dependencies.
- **Application Layer**: Use cases orchestrating domain rules and interacting via abstract ports (repositories, notification adapters).
- **Infrastructure Layer**: Technical implementations such as TypeORM repositories, database persistence, MQTT client, Telegram bot, and external services.
- **Presentation Layer**: NestJS controllers, WebSocket gateways, MQTT telemetry consumers, DTOs, and exception filters.

## 2. Folder Structure
```
src/
├── application/       # Use cases & ports
├── domain/            # Entities, domain services, errors
├── infrastructure/    # Database, MQTT, Telegram, Auth implementations
├── presentation/      # HTTP controllers, DTOs, WebSockets, MQTT consumer
├── sensors/           # Module groupings
├── devices/           # Module groupings
├── events/            # Module groupings
└── main.ts            # Entry point
```

## 3. Data Flow
1. **Request**: Client sends HTTP request or device publishes MQTT telemetry.
2. **Presentation**: Controller/Consumer validates input using DTOs (`class-validator`) and invokes an Application Use Case.
3. **Application**: Use Case coordinates domain services and repository ports.
4. **Infrastructure**: Repository implementation executes SQL queries via TypeORM and maps persistence models to domain/application results.
5. **Response**: Formatted response is returned through presentation layer.

## 4. Dependency Injection & Ports
- Repositories are injected via abstract ports (`DeviceRepositoryPort`, `SensorReadingRepositoryPort`, etc.).
- Infrastructure adapters implement these ports and are registered in NestJS modules.

## 5. Database & TypeORM
- Uses PostgreSQL with TypeORM.
- Entities are located in `src/infrastructure/database/entities/`.
- Repositories implement application ports in `src/infrastructure/database/repositories/`.

## 6. Error Handling
- Domain exceptions (`InvalidCredentialsError`) and NestJS HTTP exceptions handle errors cleanly.
- Global exception filters format error responses into standardized JSON structures (`{ success: false, error: { code, message } }`).

## 7. Authentication & Authorization
- JWT-based authentication using Passport (`JwtAuthGuard`).
- Protected routes use `@UseGuards(JwtAuthGuard)`.

## 8. Coding Conventions
- Strict TypeScript typing.
- Separate Request DTOs, Application Results, and Response DTOs.
- Avoid business logic in controllers and database queries in domain layers.

## 9. How to Add New Features (Step-by-Step Tutorial)
Example: Adding `GetDeviceStatistics`
1. Define business requirement.
2. Add methods in Domain Entity/Service if needed.
3. Define repository port interface in `src/application/ports/`.
4. Create Use Case in `src/application/use-cases/`.
5. Implement repository method in `src/infrastructure/database/repositories/`.
6. Create Request DTO and Response DTO in `src/presentation/http/`.
7. Create/update Controller endpoint to invoke the Use Case.
8. Register providers in module file (`*.module.ts`).
9. Update API and maintenance documentation.

## 10. Environment & Deployment
- Environment variables configured via `.env` and `@nestjs/config`.
- Start development server: `npm run start:dev`
- Production build: `npm run build && npm run start:prod`
