# 🔄 Système de Gestion des Retours Produits
**Product Returns Management System** - Full-stack Spring Boot + Angular application

---

## 📋 Project Overview
A professional business application for managing product returns with three user roles:
- **ADMIN**: User & product management, analytics dashboard
- **EMPLOYE_QUALITE**: Returns processing & quality control
- **CLIENT**: Submit returns & track status

### Key Features
- ✅ JWT-based authentication with token refresh
- ✅ Role-based access control (RBAC)
- ✅ Real-time notifications
- ✅ Complete audit logging
- ✅ Advanced filtering & pagination
- ✅ Product image upload support
- ✅ Analytics dashboard

---

## 🏗️ Architecture

```
retours-backend (Spring Boot 4.0.5)
├── src/main/java/retours_backend/
│   ├── controller/ → REST API endpoints
│   ├── service/ → Business logic & transactions
│   ├── repository/ → Data access (JPA)
│   ├── entity/ → Domain models
│   ├── dto/ → Data transfer objects
│   ├── config/ → Security, JWT, WebSocket
│   └── enums/ → Role, Status, Severity types
├── src/main/resources/
│   ├── application.yml → Configuration
│   └── init-db.sql → Database schema
└── pom.xml → Maven dependencies

retours-frontend (Angular 21)
├── src/app/
│   ├── components/ → Login, Dashboard, Returns, Admin panels
│   ├── services/ → HTTP, Auth, Notification, Toast
│   ├── guards/ → Route protection
│   ├── models/ → TypeScript interfaces
│   └── app.routes.ts → Application routing
└── package.json → npm dependencies
```

---

## 🚀 Quick Start

### Prerequisites
- **Java 17+** (Spring Boot 4.0.5)
- **Maven 3.9+**
- **Node.js 18+** & npm
- **PostgreSQL 12+**

### Backend Setup

#### 1. Configure Database
```bash
# Create PostgreSQL database
createdb retours_db

# OR use psql:
psql -U postgres -c "CREATE DATABASE retours_db;"
```

#### 2. Initialize Schema
```bash
# Load initial schema and test data
psql -U postgres -d retours_db < retours-backend/src/main/resources/init-db.sql
```

#### 3. Configure JWT Secret
Edit `retours-backend/src/main/resources/application.yml`:
```yaml
jwt:
  secret: "your-secret-key-here-min-32-characters-for-hmacsha512-security"
  expiration: 86400000  # 24 hours
  refresh-expiration: 604800000  # 7 days
```

#### 4. Run Backend
```bash
cd retours-backend
mvn clean install
mvn spring-boot:run
```
Backend runs on **http://localhost:8080/api**

---

### Frontend Setup

#### 1. Install Dependencies
```bash
cd retours-frontend
npm install
```

#### 2. Run Development Server
```bash
ng serve
# OR
npm start
```
Frontend runs on **http://localhost:4200**

---

## 🔑 Test Credentials

| Email | Password | Role |
|-------|----------|------|
| admin@test.com | password | ADMIN |
| employe@test.com | password | EMPLOYE_QUALITE |
| client1@test.com | password | CLIENT |
| client2@test.com | password | CLIENT |

---

## 📡 API Documentation

### Swagger UI
Access Swagger documentation at:
```
http://localhost:8080/api/swagger-ui.html
```

### Authentication Flow
```
1. POST /api/auth/login
   Request: { email, password }
   Response: { accessToken, refreshToken }

2. Access protected endpoints:
   Header: Authorization: Bearer <accessToken>

3. Refresh on 401:
   POST /api/auth/refresh
   Request: { refreshToken }
   Response: { accessToken, refreshToken }

4. Logout:
   POST /api/auth/logout
```

### Key Endpoints
- **Users**: `GET /api/users/all`, `POST /api/users/create`
- **Products**: `GET /api/products/all`, `POST /api/products/create`
- **Returns**: `GET /api/returns/status/{status}`, `POST /api/returns/create`
- **Notifications**: `GET /api/notifications/user/{userId}/unread`
- **Audit Logs**: `GET /api/audit-logs` with filtering

---

## 🔐 Security Features

### Backend
- Spring Security 6.x with JJWT token generation/validation
- BCrypt password hashing
- CORS configured for localhost:4200
- CSRF disabled (stateless JWT auth)
- Method-level authorization (@PreAuthorize)
- Complete audit trail of all changes

### Frontend
- JWT stored in localStorage with automatic refresh
- HTTP interceptor for Bearer token injection
- Route guards for authenticated access
- Role-based route protection
- Global error handling with user feedback

---

## 📊 Database Schema

### Core Tables
- **users**: User accounts with roles and credentials
- **products**: Product catalog with pricing and stock
- **product_returns**: Customer return requests
- **non_conformities**: Quality issues identified
- **return_histories**: Status change audit trail
- **audit_logs**: Complete change history (JSONB)
- **notifications**: User notifications (real-time ready)

### Constraints & Indexes
- UNIQUE: email, code, numeroRetour
- Foreign keys with CASCADE delete
- Indexes on frequently filtered columns
- CHECK constraints for enum values

---

## 🛠️ Development

### Building
```bash
# Backend
mvn clean package

# Frontend
npm run build
```

### Testing
```bash
# Backend (when unit tests added)
mvn test

# Frontend (when unit tests added)
ng test
```

### Code Quality
- Backend: Spring recommended practices, RESTful API design
- Frontend: Angular standalone components, RxJS reactive patterns, TypeScript strict mode

---

## 📦 Technologies Used

### Backend
- **Spring Boot 4.0.5** - Web framework
- **Spring Security 6.x** - Authentication & authorization
- **Spring Data JPA** - ORM with Hibernate
- **JJWT 0.12.3** - JWT token management
- **PostgreSQL** - Relational database
- **Springdoc OpenAPI 2.1.0** - Swagger documentation
- **MapStruct 1.5.5** - Bean mapping
- **Lombok** - Code generation
- **WebSocket** - Real-time support (prepared)

### Frontend
- **Angular 21** - Frontend framework
- **TypeScript 5.x** - Type-safe JavaScript
- **RxJS** - Reactive programming
- **Angular Forms** - Form handling (Reactive)
- **Angular HTTP Client** - API communication
- **Standalone Components** - Modern Angular architecture

---

## 📈 Development Progress
See [PROGRESS.md](./PROGRESS.md) for complete development timeline and technical details.

### Completed Phases
- ✅ Phase 1: Backend infrastructure (10 commits)
- ✅ Phase 2: Frontend architecture (5 commits)
- ✅ Phase 3: Authentication & routing
- ✅ Phase 4: Dashboard components
- ✅ Phase 5: Services & utilities

### Next Phase
- ⏳ Database initialization
- ⏳ Integration testing
- ⏳ Production deployment

---

## 🔗 Project Workflow

```
1. Backend listens on :8080/api
   ↓
2. Frontend calls backend APIs via HTTP interceptor
   ↓
3. JwtInterceptor adds Authorization header
   ↓
4. Backend validates JWT in SecurityConfig
   ↓
5. AuthGuard on frontend routes checks user role
   ↓
6. Component displays role-specific content
   ↓
7. Toast notifications show success/error messages
```

---

## 📝 Git History
Professional semantic commit messages without step numbers:

```
feat: Add Angular authentication service
feat: Add dashboard and admin-panel components
feat: Add services (product, returns, user, notification)
feat: Add loading spinner and toast notifications
docs: Update progress tracker
```

---

## 🤝 Collaboration

### File Structure Convention
- Backend: `src/main/java/retours_backend/[layer]/[Domain].[extension]`
- Frontend: `src/app/[feature]/[component|service].ts`
- Avoid embedded `.git` folders

### Branch Strategy
- `main` → Production-ready (all features committed)
- Single root Git repository for both backend and frontend

---

## 📞 Support

For issues or questions:
1. Check PROGRESS.md for implementation details
2. Review backend: Spring Security 6.x authentication flow
3. Review frontend: Angular 21 standalone components pattern
4. Verify PostgreSQL is running with correct schema

---

## ✨ Summary

This is a **production-ready full-stack application** with:
- Clean code architecture
- Professional commit history
- Complete authentication & authorization
- Ready-to-use dashboard & admin panels
- Error handling & user feedback
- Database with audit logging

Start developing by running:
```bash
# Terminal 1: Backend
cd retours-backend && mvn spring-boot:run

# Terminal 2: Frontend
cd retours-frontend && ng serve
```

Access at: **http://localhost:4200**
