# HTTP Interceptor Fix - 403 Forbidden Error

## Problem
The admin panel was getting a 403 (Forbidden) error when trying to fetch users from `/api/users` endpoint because the JWT token was not being sent with the HTTP requests.

## Root Cause
The `provideHttpClient()` in `app.config.ts` was not configured to use the class-based interceptors. In Angular's standalone API, you need to explicitly enable DI-based interceptors using `withInterceptorsFromDi()`.

## Solution
Updated `app.config.ts` to enable class-based interceptors.

## Changes Made

### File: `retours-frontend/src/app/app.config.ts`

**Before:**
```typescript
import { provideHttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),  // ❌ Interceptors not enabled
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true
    }
  ]
};
```

**After:**
```typescript
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HTTP_INTERCEPTORS } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withInterceptorsFromDi()),  // ✅ Interceptors enabled
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorInterceptor,
      multi: true
    }
  ]
};
```

## How It Works

### JWT Interceptor Flow:
1. **Request Interception**: Before any HTTP request is sent, the `JwtInterceptor` intercepts it
2. **Token Retrieval**: Gets the access token from `localStorage` via `authService.getAccessToken()`
3. **Header Addition**: If token exists and it's not an auth endpoint, adds `Authorization: Bearer <token>` header
4. **Error Handling**: If a 401 error occurs, attempts to refresh the token automatically
5. **Token Refresh**: Uses the refresh token to get a new access token
6. **Retry**: Retries the original request with the new token
7. **Logout**: If refresh fails, logs the user out

### What Gets Intercepted:
- ✅ `/api/users` - Now includes JWT token
- ✅ `/api/products` (POST, PUT, DELETE) - Now includes JWT token
- ✅ `/api/returns` - Now includes JWT token
- ✅ All protected endpoints - Now includes JWT token
- ❌ `/api/auth/**` - Excluded (no token needed for login/signup)

## Testing

### 1. Check Token Storage:
Open browser DevTools → Application → Local Storage → `http://localhost:4200`
- Should see `accessToken` key with JWT value
- Should see `refreshToken` key with refresh token value

### 2. Check Request Headers:
Open browser DevTools → Network tab → Click on any API request (e.g., `/api/users`)
- Request Headers should include: `Authorization: Bearer eyJhbGc...`

### 3. Test Admin Panel:
1. Login as admin (`admin@test.com` / `password`)
2. Navigate to Admin Panel
3. Click "Utilisateurs" tab
4. Should now see users loaded from database (no 403 error)

### 4. Check Console Logs:
The JWT interceptor logs useful debug information:
```
JwtInterceptor - Token: Present
JwtInterceptor - URL: http://localhost:8080/api/users
JwtInterceptor - Is Auth Endpoint: false
JwtInterceptor - Adding Bearer token to request
```

## Expected Behavior

### Successful Request:
```
GET /api/users
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Response: 200 OK
[
  { id: 1, nom: "Admin User", email: "admin@test.com", ... },
  { id: 2, nom: "Quality Employee", email: "employe@test.com", ... }
]
```

### Token Refresh on 401:
```
GET /api/users → 401 Unauthorized
→ POST /api/auth/refresh (with refresh token)
→ Response: { accessToken: "new_token..." }
→ Retry GET /api/users (with new token)
→ Response: 200 OK
```

### Logout on Refresh Failure:
```
GET /api/users → 401 Unauthorized
→ POST /api/auth/refresh → 401 Unauthorized
→ Clear tokens from localStorage
→ Redirect to /login
```

## Related Files

### Interceptors:
- `retours-frontend/src/app/services/jwt.interceptor.ts` - JWT token interceptor
- `retours-frontend/src/app/services/error.interceptor.ts` - Error handling interceptor

### Auth Service:
- `retours-frontend/src/app/services/auth.service.ts` - Handles login, token storage, refresh

### Backend Security:
- `retours-backend/src/main/java/retours_backend/config/SecurityConfig.java` - Defines protected endpoints
- `retours-backend/src/main/java/retours_backend/config/JwtAuthenticationFilter.java` - Validates JWT tokens

## Notes

- The `withInterceptorsFromDi()` is required when using class-based interceptors with Angular's standalone API
- Without it, the interceptors are registered but never executed
- Functional interceptors (using `HttpInterceptorFn`) can be used with `withInterceptors([...])` instead
- The JWT token is stored in `localStorage` and persists across page refreshes
- The interceptor automatically handles token refresh on 401 errors
- Auth endpoints (`/api/auth/**`) are excluded from token injection to avoid issues during login/signup
