# API Documentation: MQ6 Backend

Base URL: `/api/v1`

---

## 1. Authentication

### POST /api/v1/auth/login
- **Description**: Authenticate admin/user and receive JWT access token.
- **Authentication**: None (Public)
- **Request Body**:
  ```json
  {
    "username": "admin",
    "password": "securepassword"
  }
  ```
- **Success Response — 200 OK**:
  ```json
  {
    "success": true,
    "data": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
  ```
- **Error Response — 401 Unauthorized**:
  ```json
  {
    "success": false,
    "data": null,
    "error": {
      "code": "INVALID_CREDENTIALS",
      "message": "Invalid username or password"
    }
  }
  ```

---

## 2. Sensors & Telemetry

### GET /api/v1/dashboard
- **Description**: Retrieve dashboard summary metrics and device states.
- **Authentication**: None / Public (depending on guard setup)
- **Success Response — 200 OK**:
  ```json
  {
    "success": true,
    "data": {
      "onlineDevices": 2,
      "totalDevices": 3,
      "latestReading": {
        "id": 150,
        "adcValue": 350,
        "ppm": 45.2,
        "status": "NORMAL",
        "capturedAt": "2026-12-01T12:00:00.000Z"
      }
    }
  }
  ```

### GET /api/v1/sensors/latest
- **Description**: Retrieve the most recent sensor reading.
- **Success Response — 200 OK**:
  ```json
  {
    "success": true,
    "data": {
      "id": 150,
      "adcValue": 350,
      "ppm": 45.2,
      "status": "NORMAL",
      "capturedAt": "2026-12-01T12:00:00.000Z",
      "device": {
        "id": "device-001",
        "name": "MQ6 Kitchen Sensor"
      }
    }
  }
  ```

### GET /api/v1/sensors/history
- **Description**: Retrieve historical sensor readings with pagination and date filters.
- **Query Parameters**:
  - `from` (string, optional): ISO-8601 start date.
  - `to` (string, optional): ISO-8601 end date.
  - `page` (number, optional, default: 1): Page number.
  - `limit` (number, optional, default: 50): Items per page.
- **Success Response — 200 OK**:
  ```json
  {
    "success": true,
    "data": {
      "items": [
        {
          "id": 150,
          "adcValue": 350,
          "ppm": 45.2,
          "status": "NORMAL",
          "capturedAt": "2026-12-01T12:00:00.000Z"
        }
      ],
      "meta": {
        "page": 1,
        "limit": 50,
        "total": 1
      }
    }
  }
  ```

---

## 3. Events & Devices

### GET /api/v1/events
- **Description**: Retrieve recent gas hazard events with pagination.
- **Query Parameters**:
  - `page` (number, optional, default: 1)
  - `limit` (number, optional, default: 20)
- **Success Response — 200 OK**:
  ```json
  {
    "success": true,
    "data": {
      "items": [],
      "meta": { "page": 1, "limit": 20, "total": 0 }
    }
  }
  ```

### GET /api/v1/devices/status
- **Description**: Retrieve status list of all registered gas sensor devices.
- **Success Response — 200 OK**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "device-001",
        "name": "Kitchen Sensor",
        "status": "ONLINE",
        "lastSeen": "2026-12-01T12:00:00.000Z"
      }
    ]
  }
  ```

---

## 4. System Settings & Health

### GET /api/v1/health
- **Description**: System and database health check.
- **Success Response — 200 OK**:
  ```json
  {
    "status": "ok",
    "timestamp": "2026-12-01T12:00:00.000Z",
    "services": {
      "database": "UP",
      "backend": "UP"
    }
  }
  ```

### GET /api/v1/settings
- **Description**: Retrieve current gas threshold configuration.
- **Authentication**: Bearer Token (JWT Guard required)
- **Success Response — 200 OK**:
  ```json
  {
    "success": true,
    "data": {
      "warningThreshold": 300,
      "dangerThreshold": 600,
      "hysteresisMargin": 20,
      "adcMaxValue": 1023
    }
  }
  ```

### PATCH /api/v1/settings
- **Description**: Update gas threshold configuration.
- **Authentication**: Bearer Token (JWT Guard required)
- **Request Body**:
  ```json
  {
    "warningThreshold": 350,
    "dangerThreshold": 650
  }
  ```
- **Success Response — 200 OK**:
  ```json
  {
    "success": true,
    "data": {
      "warningThreshold": 350,
      "dangerThreshold": 650,
      "hysteresisMargin": 20,
      "adcMaxValue": 1023
    }
  }
  ```
