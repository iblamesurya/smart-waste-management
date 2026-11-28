# Smart Municipal Waste Management System

A full-stack **Spring Boot Microservices** + **React (Vite)** application for municipal smart-bin monitoring, citizen waste complaint reporting (with GPS coordinates and photo upload), waste collection tracking, and route management.

---

## 🤖 Instructions for AI Coding Agents (How to Deploy & Verify)

If you are an **AI coding agent** asked to run, deploy, or verify this repository locally, follow this exact sequence:

### 1. Verify Prerequisites
Check available runtimes first:
- **Java (JDK 21+)** — `java -version` (if missing from `PATH`, look for a bundled JDK inside STS/Eclipse or install OpenJDK 21; set `JAVA_HOME` and prepend `$JAVA_HOME/bin` to `PATH`).
- **Maven 3.9+** — `mvn -version` (or use each service's `./mvnw` / `.\mvnw.cmd` wrapper).
- **Node.js (18+) & npm** — `node -v && npm -v`.

### 2. Database Note (Zero External Setup Required)
All 5 data microservices (`AUTH-SERVICE`, `BIN-MONITORING-SERVICE`, `COLLECTION-SERVICE`, `ROUTE-SERVICE`, `REPORT-SERVICE`) are pre-configured to use an **embedded file-based H2 database** (`./data/*_db`) so the project boots immediately without installing PostgreSQL.
*(Optional PostgreSQL properties are preserved and commented out in each service's `src/main/resources/application.properties`.)*

### 3. Build & Start Order (CRITICAL)
You **must** start **Eureka Discovery Server first** and wait until it responds on port `8761` before starting the remaining services:

1. **Start `MS-EUREKA-SERVER` (Port `8761`)**:
   ```bash
   cd backend/MS-EUREKA-SERVER
   ./mvnw spring-boot:run   # On Windows PowerShell: .\mvnw.cmd spring-boot:run
   ```
   Wait until `http://localhost:8761/eureka/apps` returns **HTTP 200**.

2. **Start all 6 remaining backend services** (each in its own background process/terminal):
   - `backend/AUTH-SERVICE` → Port `8081`
   - `backend/BIN-MONITORING-SERVICE` → Port `8082`
   - `backend/COLLECTION-SERVICE` → Port `8083`
   - `backend/ROUTE-SERVICE` → Port `8084`
   - `backend/REPORT-SERVICE` → Port `8085`
   - `backend/API-GATEWAY` → Port `8090`

   Run `./mvnw spring-boot:run` (or `.\mvnw.cmd spring-boot:run`) inside each directory.
   > **Windows Note:** Each `*Application.java` calls a `freePort(...)` helper using PowerShell (`Get-NetTCPConnection`) on startup; on Linux/macOS, `freePort` silently catches and ignores if `powershell` is unavailable.

3. **Install & Start the React Frontend (Port `5173`)**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   > **Windows One-Command Alternative:** On Windows, you can run `.\start-all.ps1` from the repository root to launch all 7 backend services and the frontend in separate windows.

### 4. End-to-End Verification Checklist
Wait ~20–30 seconds for all services to register with Eureka, then verify:
1. **Eureka Registry:** `GET http://localhost:8761/eureka/apps` lists all 6 applications (`API-GATEWAY`, `AUTH-SERVICE`, `BIN-MONITORING-SERVICE`, `COLLECTION-SERVICE`, `ROUTE-SERVICE`, `REPORT-SERVICE`) with status `UP`.
2. **API Gateway (`8090`):**
   - `GET http://localhost:8090/api/bins` → HTTP `200`
   - `GET http://localhost:8090/api/collections` → HTTP `200`
   - `GET http://localhost:8090/api/routes` → HTTP `200`
   - `GET http://localhost:8090/api/reports` → HTTP `200`
3. **Auth Service (`8081`):**
   - `GET http://localhost:8081` → HTTP `200` (`{"service":"AUTH-SERVICE","status":"UP",...}`)
   - Register a user via `POST http://localhost:8090/auth/register` (`{"username":"admin","email":"admin@smartwaste.com","password":"password123"}`) and test login at `POST http://localhost:8090/auth/login`.
4. **Frontend UI:** `GET http://localhost:5173` → HTTP `200`.

---

## 🏗️ System Architecture

```text
[ React Frontend (:5173) ]
           │
           ▼
[ Spring Cloud API Gateway (:8090) ] ◄───► [ Netflix Eureka Server (:8761) ]
           │                                 (Service Registry & Discovery)
           ├──► /auth/**            ──► [ AUTH-SERVICE (:8081) ]
           ├──► /api/bins/**        ──► [ BIN-MONITORING-SERVICE (:8082) ]
           ├──► /api/collections/** ──► [ COLLECTION-SERVICE (:8083) ]
           ├──► /api/routes/**      ──► [ ROUTE-SERVICE (:8084) ]
           └──► /api/reports/**     ──► [ REPORT-SERVICE (:8085) ]
```

---

## 📦 Project Structure

| Directory | Port | Description |
| :--- | :--- | :--- |
| `backend/MS-EUREKA-SERVER` | `8761` | Netflix Eureka Service Discovery Server |
| `backend/API-GATEWAY` | `8090` | Spring Cloud Reactive WebFlux Gateway + CORS |
| `backend/AUTH-SERVICE` | `8081` | User registration, login, and password reset (BCrypt) |
| `backend/BIN-MONITORING-SERVICE` | `8082` | Smart bin registration, fill-level tracking, and CRUD |
| `backend/COLLECTION-SERVICE` | `8083` | Collector pickup logs and collection history |
| `backend/ROUTE-SERVICE` | `8084` | Vehicle route assignments and zone planning |
| `backend/REPORT-SERVICE` | `8085` | Citizen waste complaints with GPS coordinates & Base64 photos |
| `frontend/` | `5173` | React 19 + Vite SPA dashboard (`src/App.jsx`, `src/Auth.jsx`) |

---

## 🖥️ Quick Start for Humans

### Option A: Windows PowerShell Script
From the repo root:
```powershell
.\start-all.ps1
```
Then open **http://localhost:5173** in your browser, click **Register** to create an account, and sign in.

### Option B: Spring Tools Suite (STS) / Eclipse
Import the 7 directories under `backend/` as **Existing Maven Projects**, run `MS-EUREKA-SERVER` first (`Run As -> Spring Boot App`), then start the remaining 6 services, and run `npm install && npm run dev` inside `frontend/`.
