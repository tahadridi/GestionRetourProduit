# Project Overview

## General Description
This project is a full-stack application built using **Spring Boot** for the backend and **Angular** for the frontend. It is designed to manage returns ("retours") in a system, providing features for user authentication, product management, and more. The application is deployed on **Google Cloud Platform (GCP)** using Kubernetes for container orchestration.

---

## Backend: Spring Boot

### File Structure
The backend follows a standard **Spring Boot** project structure:

- **`RetoursBackendApplication.java`**: The main entry point of the Spring Boot application.
- **`config/`**: Contains configuration files for the application.
  - **`SecurityConfig.java`**: Configures security settings, such as allowed origins and JWT authentication.
- **`controller/`**: Contains REST controllers that handle HTTP requests and responses.
  - Each controller maps to specific endpoints and interacts with services to process requests.
- **`dto/`**: Data Transfer Objects used to transfer data between layers.
  - These are lightweight objects that carry data between the client and server.
- **`entity/`**: Represents the database entities (tables).
  - Each class is annotated with `@Entity` and maps to a table in the database.
- **`repository/`**: Contains interfaces for database operations.
  - These extend `JpaRepository` or `CrudRepository` to provide CRUD functionality.
- **`service/`**: Contains the business logic of the application.
  - Services interact with repositories and controllers.
- **`exception/`**: Handles custom exceptions for the application.
  - Includes classes for specific error handling.
- **`util/`**: Utility classes for common functionality.
- **`resources/`**:
  - **`application.properties`**: Configuration file for the application.
  - **`application.yml`**: Alternative configuration file in YAML format.
  - **`data.sql`**: Contains initial data to populate the database.

### Key Configurations
- **Database**:
  - Configured in `application.properties` or `application.yml`.
  - Example:
    ```properties
    spring.datasource.url=jdbc:postgresql://<DB_HOST>:5432/retours_db
    spring.datasource.username=postgres
    spring.datasource.password=<password>
    ```
- **Security**:
  - Configured in `SecurityConfig.java`.
  - Uses JWT for authentication.
  - Example:
    ```java
    configuration.setAllowedOriginPatterns(Arrays.asList("http://<frontend-domain>:*"));
    ```

---

## Frontend: Angular

### File Structure
The frontend follows a standard Angular project structure:

- **`src/`**:
  - **`app/`**: Contains the main application logic.
    - **`components/`**: Contains reusable UI components.
      - Example: `signup`, `login`, `navbar`.
    - **`services/`**: Contains services for API communication and shared logic.
      - Example: `auth.service.ts`, `product.service.ts`.
    - **`guards/`**: Contains route guards for authentication.
      - Example: `auth.guard.ts`.
    - **`interceptors/`**: Contains HTTP interceptors for modifying requests.
      - Example: `auth.interceptor.ts`, `jwt.interceptor.ts`.
    - **`models/`**: Contains TypeScript interfaces and models.
      - Example: `user.model.ts`, `product.model.ts`.
  - **`environments/`**: Contains environment-specific configurations.
    - **`environment.ts`**: For local development.
    - **`environment.prod.ts`**: For production.

### Key Configurations
- **API Base URL**:
  - Defined in `environment.ts` and `environment.prod.ts`.
  - Example:
    ```typescript
    export const environment = {
      production: true,
      apiBaseUrl: 'http://<backend-domain>:8080'
    };
    ```
- **Routing**:
  - Configured in `app.routes.ts`.
  - Example:
    ```typescript
    const routes: Routes = [
      { path: 'signup', component: SignupComponent },
      { path: 'login', component: LoginComponent }
    ];
    ```

---

## Kubernetes Deployment

### Backend Deployment
- **Deployment File**: `k8s/backend-deployment.yaml`
- **Key Configurations**:
  - Image: `gcr.io/gestionretour-496711/backend:latest`
  - Resources:
    ```yaml
    resources:
      requests:
        cpu: "250m"
        memory: "512Mi"
      limits:
        cpu: "500m"
        memory: "1Gi"
    ```

### Frontend Deployment
- **Deployment File**: `k8s/frontend-deployment.yaml`
- **Key Configurations**:
  - Image: `gcr.io/gestionretour-496711/frontend:latest`
  - Resources:
    ```yaml
    resources:
      requests:
        cpu: "125m"
        memory: "512Mi"
      limits:
        cpu: "250m"
        memory: "1Gi"
    ```

---

## Summary of Roles

### Backend
- **Controller**: Handles HTTP requests and responses.
- **Service**: Contains business logic.
- **Repository**: Interfaces for database operations.
- **Entity**: Represents database tables.
- **DTO**: Transfers data between layers.
- **Config**: Application and security configurations.
- **Exception**: Handles custom exceptions.

### Frontend
- **Components**: UI elements.
- **Services**: API communication and shared logic.
- **Guards**: Protects routes.
- **Interceptors**: Modifies HTTP requests.
- **Models**: Defines data structures.
- **Environments**: Environment-specific configurations.

---

This document provides a high-level overview of the project structure and configurations. Let me know if you need further details on any specific part!