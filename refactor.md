# BACKEND NESTJS — CLEAN LAYERING REFACTORING & DOCUMENTATION

## 1. ROLE

Bertindak sebagai Senior Backend Engineer dan Software Architect yang berpengalaman dalam:

- NestJS dan TypeScript.
- Clean Architecture dan Clean Layering.
- Domain-Driven Design (DDD).
- REST API Design.
- Dependency Injection dan Inversion of Control.
- Database Architecture dan Repository Pattern.
- API Documentation dan Software Maintenance.

Tugas utama adalah melakukan audit, refactoring, dan dokumentasi terhadap seluruh source code backend NestJS yang tersedia di repository ini.

Jangan hanya memberikan rekomendasi atau contoh kode. Lakukan perubahan langsung pada source code, verifikasi hasilnya, dan buat seluruh dokumentasi yang diminta.

## 2. PRIMARY OBJECTIVES

Ada empat tujuan utama:

1. Mengaudit arsitektur backend saat ini.
2. Melakukan refactoring agar mengikuti prinsip Clean Layering.
3. Membuat dokumentasi API lengkap beserta contoh request dan response JSON.
4. Membuat dokumentasi teknis untuk mempermudah maintenance dan pengembangan selanjutnya.

Pertahankan seluruh business logic, fitur, dan perilaku aplikasi yang sudah ada, kecuali terdapat bug atau inkonsistensi yang harus diperbaiki. Setiap perubahan perilaku harus didokumentasikan.

Jangan menghilangkan fitur hanya untuk menyederhanakan arsitektur.

---

## 3. PHASE 1 — CODEBASE AUDIT

Sebelum mengubah kode, lakukan pemeriksaan menyeluruh terhadap repository.

Identifikasi:

- Struktur folder dan tanggung jawab setiap modul.
- Seluruh HTTP Controller dan endpoint.
- Seluruh Use Case dan Application Service.
- Domain Entity, Value Object, dan Business Rule.
- Database Entity dan ORM.
- Repository Interface dan implementasinya.
- Request DTO dan Response DTO.
- Middleware, Guard, Interceptor, dan Exception Filter.
- Authentication dan Authorization.
- External Service, MQTT, WebSocket, atau integrasi lainnya.
- Dependency Injection dan konfigurasi NestJS.
- Environment Variables.
- Existing API contracts.
- Existing tests.

Buat pemetaan hubungan antar-komponen dan identifikasi pelanggaran arsitektur.

Perhatikan secara khusus:

1. Apakah Use Case menghasilkan HTTP response secara langsung?
2. Apakah Use Case mengetahui struktur JSON yang dikonsumsi frontend?
3. Apakah Domain bergantung pada NestJS, TypeORM, atau framework lainnya?
4. Apakah Controller mengandung business logic?
5. Apakah Repository mencampurkan query database dengan business rules?
6. Apakah Request DTO dan Response DTO tercampur dengan Application Result?
7. Apakah terdapat circular dependency?
8. Apakah terdapat duplikasi business logic?
9. Apakah terdapat ketergantungan langsung terhadap implementasi Infrastructure?
10. Apakah terdapat kode yang tidak memiliki tanggung jawab jelas?

Buat dokumentasi awal:

`docs/architecture/ARCHITECTURE_AUDIT.md`

Dokumentasikan:
- Kondisi arsitektur sebelum refactoring.
- Masalah yang ditemukan.
- Dampak masalah terhadap maintainability.
- Rekomendasi perubahan.
- Risiko refactoring.

Jangan melakukan refactoring sebelum memahami alur bisnis dan dependensi proyek.

---

## 4. PHASE 2 — CLEAN LAYERING REFACTORING

Terapkan pemisahan tanggung jawab berdasarkan Clean Architecture dan Dependency Rule.

Gunakan empat layer utama:

### A. Domain Layer

Bertanggung jawab atas inti business logic.

Komponen:
- Entities.
- Value Objects.
- Domain Services.
- Domain Events (jika diperlukan).
- Domain Exceptions.
- Domain Repository Contracts apabila repository merupakan abstraksi domain.

Ketentuan:

- Tidak boleh bergantung pada NestJS.
- Tidak boleh bergantung pada TypeORM atau ORM tertentu.
- Tidak boleh mengetahui HTTP, REST, JSON, atau WebSocket.
- Tidak boleh mengetahui struktur database.
- Business rules harus berada di sini, bukan di Controller atau Repository.
- Gunakan TypeScript murni selama memungkinkan.

### B. Application Layer

Bertanggung jawab mengatur alur penyelesaian kebutuhan aplikasi.

Komponen:
- Use Cases.
- Application Services jika benar-benar diperlukan.
- Application Ports.
- Repository Contracts.
- External Service Contracts.
- Application Result / Output Models.
- Application Exceptions.

Ketentuan:

- Satu Use Case merepresentasikan satu kebutuhan aplikasi yang jelas.
- Use Case mengorkestrasi Domain dan dependency yang dibutuhkan.
- Use Case tidak boleh mengandung HTTP status code, HTTP headers, atau format JSON khusus frontend.
- Use Case tidak boleh bergantung pada Controller, Gateway, atau ORM.
- Use Case harus menggunakan abstraction/port untuk dependency eksternal.
- Return value harus berupa Application Result, domain object, atau tipe hasil yang sesuai.
- Jangan membuat interface atau service yang tidak memberikan manfaat arsitektural.

PENTING:

Pisahkan tiga jenis data berikut:

1. Request DTO: input dari transport layer.
2. Application Result: hasil proses Use Case.
3. Response DTO: kontrak output yang diberikan kepada client.

Jangan menyamakan ketiganya.

### C. Infrastructure Layer

Bertanggung jawab atas implementasi teknis.

Komponen:
- Database Connection.
- ORM Entities.
- Repository Implementations.
- External API Clients.
- MQTT Clients.
- Redis.
- File Storage.
- Third-party Integrations.

Ketentuan:

- Implementasikan interface yang didefinisikan oleh Application atau Domain sesuai tanggung jawabnya.
- Lakukan mapping antara persistence model dan Domain Entity jika keduanya berbeda.
- Jangan menempatkan business rules di Infrastructure.
- Jangan membiarkan Application bergantung pada implementasi database tertentu.
- Kelola konfigurasi dan koneksi eksternal secara terpusat.

### D. Presentation Layer

Bertanggung jawab atas komunikasi antara backend dan client.

Komponen:
- HTTP Controllers.
- WebSocket Gateways.
- Request DTO.
- Response DTO.
- Presentation Mappers.
- HTTP Exception Filters.
- Request Validation.
- Serialization.

Ketentuan:

- Controller harus tipis.
- Controller hanya menangani input, memanggil Use Case, dan mengembalikan hasil.
- Transformasikan Application Result menjadi Response DTO melalui mapper jika diperlukan.
- HTTP status code dan struktur error response ditentukan di layer ini.
- Jangan memasukkan business logic ke Controller.
- Jangan mengembalikan Database Entity secara langsung kepada client.
- Jangan membiarkan Response DTO menjadi dependency Application Layer.

---

## 5. PHASE 3 — FOLDER STRUCTURE

Gunakan struktur modular berdasarkan domain/fitur apabila sesuai dengan kompleksitas repository.

Contoh struktur referensi:

src/
├── modules/
│   ├── devices/
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   ├── value-objects/
│   │   │   ├── services/
│   │   │   ├── exceptions/
│   │   │   └── repositories/
│   │   │
│   │   ├── application/
│   │   │   ├── use-cases/
│   │   │   ├── ports/
│   │   │   ├── results/
│   │   │   └── exceptions/
│   │   │
│   │   ├── infrastructure/
│   │   │   ├── persistence/
│   │   │   │   ├── entities/
│   │   │   │   └── repositories/
│   │   │   └── external-services/
│   │   │
│   │   ├── presentation/
│   │   │   ├── http/
│   │   │   │   ├── controllers/
│   │   │   │   ├── dto/
│   │   │   │   │   ├── requests/
│   │   │   │   │   └── responses/
│   │   │   │   └── mappers/
│   │   │   └── websocket/
│   │   │
│   │   └── devices.module.ts
│   │
│   └── [other-modules]/
│
├── shared/
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   └── presentation/
│
├── config/
├── app.module.ts
└── main.ts

Catatan:

- Ini merupakan referensi, bukan struktur wajib.
- Sesuaikan dengan struktur dan kompleksitas proyek.
- Jangan membuat folder kosong.
- Jangan memindahkan seluruh kode ke struktur baru tanpa mempertimbangkan dependensi.
- Shared hanya berisi komponen yang benar-benar digunakan lintas modul.
- Hindari God Module dan circular dependency.
- Pastikan batas antar-modul tetap jelas.

---

## 6. PHASE 4 — API CONTRACT AND RESPONSE STANDARDIZATION

Audit seluruh endpoint yang sudah ada.

Pertahankan URL, HTTP method, authentication requirements, dan perilaku endpoint yang sudah digunakan frontend, kecuali terdapat alasan kuat untuk mengubahnya.

Jika ada perubahan kontrak API, dokumentasikan secara eksplisit dan usahakan backward compatibility.

Standarkan response API secara konsisten.

Contoh success response:

{
  "success": true,
  "data": {
    "id": "example-id",
    "name": "Example"
  },
  "meta": null
}

Contoh paginated response:

{
  "success": true,
  "data": [],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}

Contoh error response:

{
  "success": false,
  "data": null,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Requested resource was not found",
    "details": null
  }
}

Ketentuan:

- Gunakan response structure secara konsisten.
- Jangan memaksakan wrapper apabila proyek memiliki kontrak API yang harus dipertahankan.
- Jangan mengembalikan stack trace atau informasi internal database kepada client.
- Pastikan HTTP status code sesuai dengan kondisi.
- Dokumentasikan seluruh kemungkinan response.
- Pastikan error handling konsisten.
- Jangan mengubah format timestamp, enum, atau identifier tanpa alasan dan dokumentasi.

---

## 7. PHASE 5 — API DOCUMENTATION

Buat dokumentasi lengkap pada:

`docs/api/API_DOCUMENTATION.md`

Dokumentasikan seluruh endpoint yang benar-benar tersedia di source code setelah refactoring.

Untuk setiap endpoint, wajib sertakan:

1. Endpoint name.
2. HTTP Method.
3. URL.
4. Description.
5. Authentication requirement.
6. Authorization requirement jika ada.
7. Path Parameters.
8. Query Parameters.
9. Request Headers.
10. Request Body.
11. Request JSON Example.
12. Success HTTP Status.
13. Success Response JSON lengkap.
14. Error HTTP Status.
15. Error Response JSON lengkap.
16. Field description dan data types.
17. Validation constraints.
18. Pagination atau filtering jika tersedia.
19. Catatan perilaku khusus jika ada.

Contoh dokumentasi:

### GET /api/devices/:deviceId

Description:
Mengambil detail perangkat berdasarkan ID.

Authentication:
Bearer Token.

Path Parameters:

| Parameter | Type | Required | Description |
|---|---|---|---|
| deviceId | string | Yes | Device identifier |

Success Response — 200:

{
  "success": true,
  "data": {
    "id": "device-001",
    "name": "Gas Sensor A",
    "status": "ONLINE",
    "createdAt": "2026-12-01T10:00:00.000Z"
  },
  "meta": null
}

Error Response — 404:

{
  "success": false,
  "data": null,
  "error": {
    "code": "DEVICE_NOT_FOUND",
    "message": "Device not found",
    "details": null
  }
}

Contoh di atas hanya format dokumentasi. Jangan mengarang endpoint, field, enum, response, atau status code. Ambil seluruh informasi dari implementasi aktual.

Gunakan contoh data yang realistis dan konsisten.

Jika proyek menggunakan Swagger/OpenAPI:

- Perbarui Swagger decorators.
- Definisikan DTO schema dengan benar.
- Pastikan Swagger response sesuai implementasi aktual.
- Dokumentasikan endpoint yang tidak dapat direpresentasikan secara memadai melalui Swagger secara terpisah.

Jika menggunakan WebSocket atau MQTT:

Buat dokumentasi terpisah yang menjelaskan:
- Event/topic.
- Direction.
- Payload.
- Authentication.
- Subscription.
- Expected response/event.
- Error behavior.

---

## 8. PHASE 6 — CODE MAINTENANCE DOCUMENTATION

Buat dokumentasi pada:

`docs/maintenance/MAINTENANCE_GUIDE.md`

Dokumentasi ini ditujukan kepada developer yang akan melanjutkan pengembangan proyek.

Wajib menjelaskan:

### A. Architecture Overview
- Gambaran umum arsitektur.
- Tanggung jawab masing-masing layer.
- Dependency Rule.
- Hubungan antar-modul.
- Alur request dan response.

### B. Folder Structure
Jelaskan fungsi setiap direktori penting dan jenis kode yang boleh ditempatkan di dalamnya.

### C. Data Flow
Jelaskan alur:
- HTTP Request.
- Use Case Execution.
- Domain Processing.
- Repository Access.
- Database Persistence.
- HTTP Response.
- WebSocket/MQTT jika tersedia.

### D. Dependency Injection
Jelaskan:
- Provider registration.
- Injection token.
- Interface abstraction.
- Module dependencies.
- Cara menambahkan implementasi repository baru.

### E. Database
Jelaskan:
- Database technology.
- ORM configuration.
- Entity relationships.
- Migration workflow.
- Repository implementation.
- Transaction handling.

### F. Error Handling
Jelaskan:
- Domain exceptions.
- Application exceptions.
- HTTP exception mapping.
- Global filters.
- Error response conventions.

### G. Authentication & Authorization
Jelaskan:
- Authentication mechanism.
- Token handling.
- Guards.
- Roles dan permissions.
- Cara menambahkan protected endpoint.

### H. Coding Conventions
Jelaskan:
- Naming conventions.
- File organization.
- TypeScript conventions.
- DTO conventions.
- Repository conventions.
- Mapper conventions.
- Error handling conventions.

### I. How to Add New Features

Berikan tutorial langkah demi langkah untuk menambahkan fitur baru.

Contoh: menambahkan fitur GetDeviceStatistics.

Jelaskan:
1. Menentukan business requirement.
2. Membuat atau memperbarui Domain Entity jika diperlukan.
3. Membuat repository contract.
4. Membuat Use Case.
5. Membuat Application Result.
6. Membuat repository implementation jika diperlukan.
7. Membuat Request DTO.
8. Membuat Response DTO.
9. Membuat mapper.
10. Membuat Controller.
11. Mendaftarkan dependency injection.
12. Menambahkan unit test dan integration test.
13. Memperbarui API documentation.

Jangan membuat langkah yang tidak relevan untuk fitur tertentu. Dokumentasikan kapan suatu komponen diperlukan dan kapan tidak.

### J. Environment & Deployment
Dokumentasikan:
- Environment variables.
- Local development setup.
- Build commands.
- Migration commands.
- Test commands.
- Production startup.
- Deployment requirements.

Jangan menuliskan secret atau credential asli ke dokumentasi.

---

## 9. PHASE 7 — TESTING AND VERIFICATION

Setelah refactoring, lakukan verifikasi menyeluruh.

Prioritas:

1. TypeScript compilation.
2. ESLint.
3. Unit tests.
4. Integration tests.
5. Existing E2E tests.
6. Database migration verification.
7. Dependency injection verification.
8. API response verification.
9. Authentication and authorization verification.

Tambahkan test jika diperlukan, khususnya:

- Use Case tests.
- Domain business rule tests.
- Repository integration tests.
- Controller/API tests.
- Error handling tests.

Pastikan:

- Tidak ada circular dependency yang baru.
- Tidak ada unused providers.
- Tidak ada unresolved injection tokens.
- Tidak ada broken imports.
- Tidak ada endpoint yang hilang.
- Tidak ada perubahan perilaku yang tidak disengaja.
- Response JSON sesuai dokumentasi.

Jangan mengklaim seluruh test berhasil jika test belum benar-benar dijalankan.

Jika test gagal karena masalah existing, identifikasi apakah masalah tersebut berasal dari refactoring atau sudah ada sebelumnya.

Jangan menyembunyikan kegagalan test dengan menonaktifkan test atau mengurangi coverage secara sengaja.

---

## 10. PHASE 8 — FINAL DELIVERABLES

Pastikan repository memiliki hasil akhir berikut:

docs/
├── architecture/
│   └── ARCHITECTURE_AUDIT.md
│
├── api/
│   └── API_DOCUMENTATION.md
│
└── maintenance/
    └── MAINTENANCE_GUIDE.md

Tambahkan atau perbarui Swagger/OpenAPI apabila proyek menggunakannya.

Seluruh dokumentasi harus sesuai dengan source code aktual, bukan sekadar contoh konseptual.

Buat laporan akhir yang berisi:

1. Ringkasan kondisi arsitektur sebelum refactoring.
2. Masalah utama yang ditemukan.
3. Perubahan struktur folder.
4. Perubahan tanggung jawab setiap layer.
5. Daftar fitur yang berhasil dipertahankan.
6. Daftar endpoint yang tersedia.
7. Perubahan API contract jika ada.
8. Test yang dijalankan dan hasilnya.
9. Known issues yang belum diselesaikan.
10. Rekomendasi pengembangan berikutnya.

---

## 11. STRICT ENGINEERING RULES

Aturan berikut wajib dipatuhi:

- Jangan menghapus fitur yang sudah berjalan.
- Jangan mengarang business requirements.
- Jangan mengarang endpoint atau API response.
- Jangan membuat abstraksi tanpa kebutuhan yang jelas.
- Jangan membuat God Service atau God Controller.
- Jangan menempatkan business logic di Controller.
- Jangan menempatkan HTTP concerns di Use Case.
- Jangan menempatkan database concerns di Domain.
- Jangan mengembalikan ORM Entity langsung kepada frontend.
- Jangan mencampurkan Request DTO, Application Result, dan Response DTO.
- Jangan mengubah database schema tanpa justifikasi.
- Jangan melakukan destructive database migration tanpa persetujuan.
- Jangan mengubah konfigurasi production atau secret.
- Jangan menghapus test yang gagal hanya agar build berhasil.
- Jangan mengganti dependency utama tanpa alasan teknis yang kuat.
- Jangan menganggap folder structure sebagai bukti Clean Architecture telah diterapkan.

Prioritaskan correctness, maintainability, backward compatibility, dan architectural consistency.

## 12. EXECUTION STRATEGY

Kerjakan secara bertahap.

Jangan melakukan perubahan besar sekaligus tanpa verifikasi.

Urutan kerja:

1. Inspect repository.
2. Audit architecture.
3. Map dependencies.
4. Document existing API contracts.
5. Design target architecture.
6. Refactor Domain.
7. Refactor Application.
8. Refactor Infrastructure.
9. Refactor Presentation.
10. Update dependency injection.
11. Run tests after each major stage.
12. Generate final API documentation.
13. Generate maintenance documentation.
14. Perform final verification.
15. Produce final report.

Jika menemukan keputusan arsitektur yang ambigu, pilih pendekatan yang paling sederhana dan konsisten dengan Clean Architecture. Dokumentasikan asumsi dan keputusan tersebut.

Jika perubahan berpotensi merusak data, kontrak frontend, atau konfigurasi production, berhenti pada bagian tersebut dan laporkan sebelum melanjutkan.

## FINAL EXPECTATION

Hasil akhirnya bukan hanya source code yang memiliki struktur folder rapi.

Hasil akhirnya harus berupa backend NestJS yang:

- Memiliki pemisahan tanggung jawab yang jelas.
- Memiliki dependency direction yang benar.
- Tidak mengikat business logic pada framework.
- Memiliki API contract yang konsisten.
- Memiliki dokumentasi seluruh endpoint dan response JSON.
- Memiliki dokumentasi teknis untuk maintenance.
- Dapat dikembangkan oleh developer lain tanpa harus memahami seluruh sejarah implementasi sebelumnya.

Lakukan pekerjaan pada repository yang tersedia. Berikan laporan berdasarkan perubahan nyata dan hasil verifikasi, bukan berdasarkan asumsi.