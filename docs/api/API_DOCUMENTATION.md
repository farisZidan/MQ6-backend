# Dokumentasi API - MQ6 Backend

Dokumentasi teknis untuk seluruh REST API endpoint dan WebSocket events pada **MQ6 Backend** (NestJS).

**Konvensi Kontrak Data:**

* Semua endpoint berbasis HTTP menggunakan base URL `/api/v1`.
* Response sukses standar menggunakan struktur pembungkus `{ "success": true, "data": ... }` (kecuali endpoint `/health` untuk kebutuhan *health probe* standar).
* Setiap data yang berelasi dengan perangkat wajib menyertakan `deviceCode` (contoh: `"MQ6-DEV-01"`) sebagai identitas yang dibaca pengguna di dashboard, sementara `deviceId` (UUID) tetap disertakan sebagai referensi relasi internal.

---

## Daftar Endpoint REST API

### 1. Autentikasi (`/api/v1/auth`)

#### `POST /api/v1/auth/login`

Autentikasi admin untuk mendapatkan token akses JWT.

* **Request Headers:**
  * `Content-Type: application/json`
* **Request Body (JSON):**

  ```json
  {
    "username": "Atmin",
    "password": "Rahasia"
  }
  ```
* **Response Sukses (`200 OK`):**

  ```json
  {
    "success": true,
    "data": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
  ```
* **Response Error:**
  * `400 Bad Request`: Jika format request body tidak valid/kosong.
  * `401 Unauthorized`: Jika username atau password salah.

---

### 2. Sensor & Dashboard (`/api/v1`)

#### `GET /api/v1/dashboard`

Mengambil ringkasan data dashboard sistem monitoring gas (pembacaan terbaru, informasi perangkat, dan konfigurasi ambang batas).

* **Request Headers:** None
* **Query Parameters:** None
* **Response Sukses (`200 OK`):**

  ```json
{
    "success": true,
    "data": {
        "latestReading": {
            "readingId": "056f9897-ecd0-42da-a21a-74b81d7b151e",
            "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
            "deviceCode": "gas-device-01",
            "deviceName": "Device gas-device-01",
            "messageId": "esp8266-f3fd05-4870269",
            "rawValue": 49,
            "gasStatus": "NORMAL",
            "capturedAt": "2026-11-28T17:06:25.000Z",
            "receivedAt": "2026-11-28T17:06:26.259Z"
        },
        "deviceStatus": {
            "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
            "deviceCode": "gas-device-01",
            "deviceName": "Device gas-device-01",
            "status": "OFFLINE",
            "lastSeenAt": "2026-11-28T17:06:26.259Z",
            "firmwareVersion": "1.2.1"
        },
        "recentEvents": [
            {
                "eventId": "415617e7-259e-4205-b95f-c089b5a6b338",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "eventType": "DEVICE_OFFLINE",
                "severity": "WARNING",
                "previousStatus": null,
                "currentStatus": null,
                "description": "Perangkat gas-device-01 terputus..",
                "occurredAt": "2026-11-28T17:07:00.007Z"
            },
            {
                "eventId": "6df6e2b9-d9fb-44ec-b67c-92dfe71bd272",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "eventType": "DEVICE_ONLINE",
                "severity": "INFO",
                "previousStatus": null,
                "currentStatus": null,
                "description": "Perangkat gas-device-01 kembali ONLINE",
                "occurredAt": "2026-11-28T15:46:25.270Z"
            },
            {
                "eventId": "808f0407-09d9-448c-8ea3-c2edd58256db",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "eventType": "DEVICE_OFFLINE",
                "severity": "WARNING",
                "previousStatus": null,
                "currentStatus": null,
                "description": "Perangkat gas-device-01 terputus (OFFLINE)",
                "occurredAt": "2026-11-28T15:42:50.006Z"
            },
            {
                "eventId": "ef4f5a99-2e21-4bf7-8f10-66034f3b5405",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "eventType": "GAS_STATUS_CHANGED",
                "severity": "INFO",
                "previousStatus": "WARNING",
                "currentStatus": "NORMAL",
                "description": "Status gas berubah dari WARNING menjadi NORMAL",
                "occurredAt": "2026-11-28T15:41:21.000Z"
            },
            {
                "eventId": "1e83fe4f-ee82-400f-9517-633607a2a137",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "eventType": "GAS_STATUS_CHANGED",
                "severity": "WARNING",
                "previousStatus": "NORMAL",
                "currentStatus": "WARNING",
                "description": "Status gas berubah dari NORMAL menjadi WARNING",
                "occurredAt": "2026-11-28T15:41:09.000Z"
            }
        ]
    }
}
  ```

#### `GET /api/v1/sensors/latest`

Mengambil data pembacaan sensor terbaru dari perangkat.

* **Response Sukses (`200 OK`):**

  ```json
{
    "success": true,
    "data": {
        "id": "056f9897-ecd0-42da-a21a-74b81d7b151e",
        "deviceId": "5cb17642-4f55-4437-9077-4b7e19e9f63",
        "messageId": "esp8266-f3fd05-4870269",
        "rawValue": 49,
        "gasStatus": "NORMAL",
        "capturedAt": "2026-11-28T17:06:25.000Z",
        "receivedAt": "2026-11-28T17:06:26.259Z",
        "createdAt": "2026-11-28T10:06:26.260Z",
        "device": {
            "id": "5cb17642-4f55-4437-9077-4b7e19e29f63",
            "deviceCode": "gas-device-01",
            "name": "Device gas-device-01",
            "isActive": true,
            "lastSeenAt": "2026-11-28T17:06:26.259Z",
            "connectionStatus": "OFFLINE",
            "firmwareVersion": "1.2.1",
            "createdAt": "2026-11-02T19:56:41.139Z",
            "updatedAt": "2026-11-28T10:07:00.003Z"
        }
    }
}
  ```

#### `GET /api/v1/sensors/history`

Mengambil riwayat data pembacaan sensor dengan filter rentang waktu dan paginasi.

* **Query Parameters:**
  * `deviceCode` (string, optional): Filter berdasarkan kode perangkat (mis. `MQ6-DEV-01`)
  * `from` (string, optional): ISO-8601 start date (mis. `2026-06-01T00:00:00Z`)
  * `to` (string, optional): ISO-8601 end date (mis. `2026-06-07T00:00:00Z`)
  * `page` (number, optional, default: `1`)
  * `limit` (number, optional, default: `50`, max: `100`)
* **Response Sukses (`200 OK`):**

  ```json
  {
    "success": true,
    "data": {
        "items": [
            {
                "readingId": "056f9897-ecd0-42da-a21a-74b81d7b151e",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "deviceName": "Device gas-device-01",
                "messageId": "esp8266-f3fd05-4870269",
                "rawValue": 49,
                "gasStatus": "NORMAL",
                "capturedAt": "2026-11-28T17:06:25.000Z",
                "receivedAt": "2026-11-28T17:06:26.259Z"
            },
            {
                "readingId": "26b6ce89-8954-4f73-ae95-e9259dc6044d",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "deviceName": "Device gas-device-01",
                "messageId": "esp8266-f3fd05-4868267",
                "rawValue": 49,
                "gasStatus": "NORMAL",
                "capturedAt": "2026-11-28T17:06:23.000Z",
                "receivedAt": "2026-11-28T17:06:24.166Z"
            },
            {
                "readingId": "0fe0978c-5a20-433d-99ca-f4c0f08ef4e1",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "deviceName": "Device gas-device-01",
                "messageId": "esp8266-f3fd05-4866267",
                "rawValue": 48,
                "gasStatus": "NORMAL",
                "capturedAt": "2026-11-28T17:06:21.000Z",
                "receivedAt": "2026-11-28T17:06:22.162Z"
            },
        ],
        "meta": {
            "page": 1,
            "limit": 50,
            "total": 2836,
            "totalPages": 57
        }
    }
}
  ```
* **Response Error:**
  * `400 Bad Request`: Jika format parameter tanggal tidak valid (`from` / `to`) atau `from > to`.

#### `GET /api/v1/events`

Mengambil daftar event sistem/gas terbaru.

* **Query Parameters:**
  * `deviceCode` (string, optional): Filter berdasarkan kode perangkat (mis. `MQ6-DEV-01`)
  * `page` (number, optional, default: `1`)
  * `limit` (number, optional, default: `20`, max: `100`)
* **Response Sukses (`200 OK`):**

  ```json
{
    "success": true,
    "data": {
        "items": [
            {
                "eventId": "415617e7-259e-4205-b95f-c089b5a6b338",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "deviceName": "Device gas-device-01",
                "eventType": "DEVICE_OFFLINE",
                "severity": "WARNING",
                "previousStatus": null,
                "currentStatus": null,
                "description": "Perangkat gas-device-01 terputus (OFFLINE)",
                "occurredAt": "2026-11-28T17:07:00.007Z"
            },
            {
                "eventId": "6df6e2b9-d9fb-44ec-b67c-92dfe71bd272",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "deviceName": "Device gas-device-01",
                "eventType": "DEVICE_ONLINE",
                "severity": "INFO",
                "previousStatus": null,
                "currentStatus": null,
                "description": "Perangkat gas-device-01 kembali ONLINE",
                "occurredAt": "2026-11-28T15:46:25.270Z"
            },
            {
                "eventId": "808f0407-09d9-448c-8ea3-c2edd58256db",
                "deviceId": "5cb17642-4f55-4437-9077-4b7e19e29f63",
                "deviceCode": "gas-device-01",
                "deviceName": "Device gas-device-01",
                "eventType": "DEVICE_OFFLINE",
                "severity": "WARNING",
                "previousStatus": null,
                "currentStatus": null,
                "description": "Perangkat gas-device-01 terputus (OFFLINE)",
                "occurredAt": "2026-11-28T15:42:50.006Z"
            }
        ],
        "meta": {
            "page": 1,
            "limit": 20,
            "total": 43,
            "totalPages": 3
        }
    }
}
  ```

#### `GET /api/v1/devices/status`

Mengambil status koneksi dari semua perangkat terdaftar.

* **Response Sukses (`200 OK`):**

  ```json
{
    "success": true,
    "data": [
        {
            "id": "5cb17642-4f55-4437-9077-4b7e19e29f63",
            "deviceCode": "gas-device-01",
            "name": "Device gas-device-01",
            "isActive": true,
            "lastSeenAt": "2026-11-28T17:06:26.259Z",
            "connectionStatus": "OFFLINE",
            "firmwareVersion": "1.2.1",
            "createdAt": "2026-11-02T19:56:41.139Z",
            "updatedAt": "2026-11-28T10:07:00.003Z"
        },
        {
            "id": "c0da00f3-f286-4fb4-abc8-df107d87b7e7",
            "deviceCode": "gas-testing-02",
            "name": "Device gas-testing-02",
            "isActive": true,
            "lastSeenAt": "2026-11-03T11:54:26.688Z",
            "connectionStatus": "OFFLINE",
            "firmwareVersion": "1.0.0",
            "createdAt": "2026-11-03T04:54:26.689Z",
            "updatedAt": "2026-11-03T04:55:00.010Z"
        }
    ]
}
  ```

#### `GET /api/v1/health`

Memeriksa status kesehatan aplikasi dan koneksi database.

* **Response Sukses (`200 OK`):**

  ```json
{
    "status": "ok",
    "timestamp": "2026-12-03T12:50:20.352Z",
    "services": {
        "database": "UP",
        "backend": "UP"
    }
}
  ```

---

### 3. Settings (`/api/v1/settings`)

*Catatan: Semua endpoint di bawah ini dilindungi oleh JWT Authentication (`Authorization: Bearer <token>`).*

#### `GET /api/v1/settings`

Mengambil konfigurasi sistem saat ini (threshold gas, hysteresis, dll).

* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
* **Response Sukses (`200 OK`):**

  ```json
{
    "success": true,
    "data": {
        "id": "719d5168-1ea6-46a0-9dfd-de70cd8c5dd0",
        "warningThreshold": 550,
        "dangerThreshold": 800,
        "hysteresisMargin": 30,
        "adcMaxValue": 1023,
        "updatedAt": "2026-11-23T08:11:11.273Z"
    }
}
  ```

#### `PATCH /api/v1/settings`

Memperbarui konfigurasi sistem (threshold dan margin).

* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
  * `Content-Type: application/json`
* **Request Body (JSON):**

  ```json
  {
    "warningThreshold": 450,
    "dangerThreshold": 700,
    "hysteresisMargin": 25,
    "adcMaxValue": 1023
  }
  ```

  *(Semua field opsional, tetapi jika `warningThreshold` dan `dangerThreshold` dikirim bersamaan, `warningThreshold` harus lebih kecil dari `dangerThreshold`).*
* **Response Sukses (`200 OK`):**

  ```json
  {
    "success": true,
    "data": {
      "settingId": "uuid",
      "warningThreshold": 450,
      "dangerThreshold": 700,
      "hysteresisMargin": 25,
      "adcMaxValue": 1023,
      "updatedAt": "2026-06-06T12:00:00.000Z"
    }
  }
  ```
* **Response Error:**
  * `400 Bad Request`: Jika `warningThreshold >= dangerThreshold` atau validasi gagal.
  * `401 Unauthorized`: Jika token JWT tidak disertakan atau tidak valid.

---

## WebSocket Events (Namespace: `/dashboard`)

Koneksi WebSocket tersedia pada endpoint Socket.io namespace `/dashboard` (mis. `wss://mq6-api.home-lab-server.web.id/dashboard`).

### Server to Client Events:

1. **`sensor:update`**

   * Dikirim saat ada data pembacaan sensor baru masuk via MQTT.
   * **Payload JSON:**

     ```json
     {
       "readingId": "uuid",
       "deviceId": "uuid",
       "deviceCode": "MQ6-DEV-01",
       "rawValue": 300,
       "gasStatus": "NORMAL",
       "capturedAt": "2026-06-06T12:00:00.000Z"
     }
     ```

2. **`event:new`**

   * Dikirim saat terjadi perubahan status penting atau event baru.
   * **Payload JSON:**

     ```json
     {
       "eventId": "uuid",
       "deviceId": "uuid",
       "deviceCode": "MQ6-DEV-01",
       "eventType": "STATUS_CHANGED",
       "severity": "WARNING",
       "previousStatus": "NORMAL",
       "currentStatus": "WARNING",
       "description": "Gas level rose to warning threshold",
       "occurredAt": "2026-06-06T12:00:00.000Z"
     }
     ```

3. **`device:status`**

   * Dikirim saat status koneksi perangkat berubah (`ONLINE`/`OFFLINE`).
   * **Payload JSON:**

     ```json
     {
       "deviceId": "uuid",
       "deviceCode": "MQ6-DEV-01",
       "connectionStatus": "OFFLINE",
       "lastSeenAt": "2026-06-06T11:59:00.000Z"
     }
     ```