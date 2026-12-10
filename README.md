# Vehicle Access Control

A vehicle entry, exit, and parking-billing application developed as an **internship project**. The Java backend exposes REST endpoints for registering vehicles, tracking parking sessions, calculating charges, viewing access logs, and providing daily dashboard totals. A React frontend consumes the API.

## Backend technology

- Java 17
- Spring Boot 4.0.4
- Spring Web MVC for REST endpoints
- Spring Data JPA and Hibernate for persistence
- PostgreSQL
- Spring Security for HTTP security configuration
- Spring Mail and Thymeleaf for optional HTML billing receipts
- Maven for build and dependency management
- Lombok for reducing entity and DTO boilerplate

## Backend structure

```text
backend/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/com/example/vehicleaccess/
    │   │   ├── config/       # Security and CORS configuration
    │   │   ├── controller/  # REST API endpoints
    │   │   ├── dto/          # API request and response objects
    │   │   ├── model/        # Vehicle and access-log JPA entities
    │   │   ├── repository/   # Spring Data JPA repositories
    │   │   ├── service/      # Billing and email services
    │   │   └── VehicleAccessApplication.java
    │   └── resources/
    │       ├── application.properties
    │       └── templates/billing-receipt.html
    └── test/                 # Spring application context test
```

## How it works

`VehicleController` handles the API under `/api`. A vehicle entry creates or updates the vehicle record and starts an access log with `PARKED` status. An exit closes the latest parked session, calculates its duration and charge through `BillingService`, changes its status to `COMPLETED`, and returns the billing details. If an owner email is present, `EmailService` renders `billing-receipt.html` with Thymeleaf and attempts to send the receipt.

`Vehicle` stores the vehicle number, type, and owner contact details. `AccessLog` records each parking session, including entry/exit timestamps, duration, amount, and status. Repositories provide lookups for active sessions, vehicle history, paginated logs, and dashboard aggregates.

### Billing rules

The charge is calculated in rounded-up parking hours. The first hour uses a vehicle-type base rate; each subsequent hour uses the additional-hour rate.

| Vehicle type | First hour | Each additional hour |
| --- | ---: | ---: |
| Car | ₹50 | ₹20 |
| Bike | ₹30 | ₹15 |
| Truck | ₹100 | ₹50 |

Unknown vehicle types use the Car rates. An exit recorded within the same minute as entry is treated as one minute for billing, which falls under the first-hour charge.

## API overview

All endpoints are under `/api`:

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/vehicles/entry` | Register a vehicle entry; body uses `EntryRequestDto` fields such as `vehicleNumber`, `vehicleType`, `ownerName`, `ownerPhone`, and `ownerEmail`. |
| `PUT` | `/vehicles/exit/{vehicleNumber}` | Record exit, calculate the bill, and return a `LogResponseDto`. |
| `GET` | `/logs?page=0&size=10` | Return paginated logs, newest entry first. |
| `GET` | `/logs/{vehicleNumber}` | Return the selected vehicle's logs, newest first. |
| `GET` | `/dashboard/summary` | Return today's entry count, current parked count, and revenue. |

## Run the backend locally

### Requirements

- JDK 17
- PostgreSQL
- Maven (or use the included Maven Wrapper)

Create a PostgreSQL database named `vehicle_access_db`, then configure the connection and (if using email receipts) SMTP settings. Provide credentials through environment variables rather than committing secrets:

```bash
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/vehicle_access_db
export SPRING_DATASOURCE_USERNAME=postgres
export SPRING_DATASOURCE_PASSWORD=your-local-password

# Optional: needed only when sending email receipts
export SPRING_MAIL_USERNAME=your-smtp-account
export SPRING_MAIL_PASSWORD=your-smtp-app-password
```

Start the API from the `backend` directory:

```bash
cd backend
./mvnw spring-boot:run
```

The API listens on port `8080` by default. Run the backend test suite with:

```bash
cd backend
./mvnw test
```

## Frontend

The React + TypeScript frontend lives in `frontend/` and uses Vite. Start it separately with:

```bash
cd frontend
npm ci
npm run dev
```

The frontend API client currently targets `http://localhost:8080/api`.

## Configuration and security notes

- `application.properties` currently includes database and SMTP credentials. Treat any credentials committed there as exposed: rotate them and move configuration to environment variables or a secrets manager before sharing or deploying the project.
- `SecurityConfig` permits requests to `/api/**` and allows wildcard CORS origins. This is a development setup, not production access control. Restrict origins and protect endpoints with an appropriate authentication and authorization design before deployment.
- The frontend's `Login.tsx` uses a hard-coded demo credential check; it is not connected to backend authentication and must not be used as a security boundary.
- Hibernate schema generation is configured with `ddl-auto=update`; use reviewed database migrations for production deployments.

## Tests

The backend currently has a Spring Boot context-load test in `VehicleAccessApplicationTests`. Add focused tests for entry/exit state transitions, billing rates and rounding, repository queries, and controller responses as the project grows.
