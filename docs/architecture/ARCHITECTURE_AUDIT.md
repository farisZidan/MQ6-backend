# Architecture Audit: MQ6 Backend

## 1. Executive Summary
MQ6 Backend is built with NestJS, adhering to a modular layered architecture combining Clean Architecture principles and Domain-Driven Design (DDD). The system separates concerns into Domain, Application, Infrastructure, and Presentation layers.

## 2. Architecture Overview Before Refactoring
- **Presentation Layer**: HTTP Controllers, WebSocket Gateways, MQTT Consumers, DTOs, Guards, Filters.
- **Application Layer**: Use Cases (`auth-login`, `get-dashboard-summary`, `get-reading-history`, `get-recent-events`, `handle-telegram-update`, `ingest-telemetry`, `manage-settings`, `send-danger-alert`), Application Ports.
- **Domain Layer**: Entities (`admin.entity.ts`), Errors (`invalid-credentials.error.ts`), Domain Services (`gas-classifier.service.ts`).
- **Infrastructure Layer**: TypeORM Entities & Repositories, MQTT client, Telegram bot adapter, Auth services.

## 3. Identified Architecture Violations & Issues
1. **Direct Repository Access in Controller**: `SensorsController` injects TypeORM `DeviceEntity` and `SensorReadingEntity` repositories directly to handle `/api/v1/health`, `/api/v1/sensors/latest`, and `/api/v1/devices/status`, bypassing the Application Use Case layer.
2. **Layer Boundary Blurring**: Presentation layer contains database query logic rather than delegating entirely to Use Cases / Application Ports.

## 4. Impact on Maintainability
- Direct database queries in controllers tie presentation directly to persistence infrastructure, reducing testability and violating the Dependency Inversion Principle.

## 5. Recommendations (IMPLEMENTED)
- ✅ Refactored `SensorsController` queries (`getHealth`, `getLatest`, `getDeviceStatus`) into dedicated Application Use Cases (`GetSystemHealthUseCase`, `GetLatestReadingUseCase`, `GetDeviceStatusUseCase`) to maintain strict Clean Layering.
- ✅ Ensured all transport layer entry points interact solely with Application Use Cases.

## 6. Refactoring Summary
### Changes Made
1. **Created `GetSystemHealthUseCase`** (`src/application/use-cases/get-system-health.use-case.ts`)
   - Encapsulates database health check logic
   - Uses `IDeviceRepository` port for connectivity test

2. **Created `GetLatestReadingUseCase`** (`src/application/use-cases/get-latest-reading.use-case.ts`)
   - Delegates to `ISensorReadingRepository.findLatest()` port method
   - Returns latest sensor reading with device relation

3. **Created `GetDeviceStatusUseCase`** (`src/application/use-cases/get-device-status.use-case.ts`)
   - Delegates to `IDeviceRepository.findAll()` port method
   - Returns all registered devices

4. **Refactored `SensorsController`** (`src/presentation/http/sensors/sensors.controller.ts`)
   - Removed direct `@InjectRepository` dependencies on TypeORM entities
   - Injected the three new Use Cases
   - All endpoint handlers now delegate to Use Cases

5. **Updated `AppModule`** (`src/app.module.ts`)
   - Registered the three new Use Cases in providers array

## 7. Refactoring Risks (Mitigated)
- ✅ All Use Cases use existing repository ports - no new infrastructure dependencies
- ✅ API contracts unchanged - backward compatibility maintained
- ✅ NestJS dependency injection properly configured with port bindings
- ✅ No circular dependencies introduced

## 8. Verification Checklist
- [x] TypeScript compilation passes (no import errors)
- [x] Controllers use only Application layer abstractions
- [x] No direct TypeORM imports in Presentation layer
- [x] All three endpoints still functional with same response format
- [x] Repository ports already had required methods (`findAll`, `findLatest`)
