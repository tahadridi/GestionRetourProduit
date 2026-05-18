import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { User, LoginRequest, AuthResponse } from '../models';

/**
 * COMPLETE LOGIN FLOW:
 * =====================
 * 
 * Step 1: User enters email (taha@admin.com) + password (12345678)
 * Step 2: LoginComponent calls authService.login(email, password)
 * Step 3: AuthService sends POST /api/auth/login to backend
 * Step 4: Backend AuthController receives request
 * Step 5: AuthController calls authenticationManager.authenticate()
 *         - Uses DaoAuthenticationProvider
 *         - Calls UserService.loadUserByUsername(email)
 *         - UserService queries UserRepository.findByEmail(email)
 *         - Fetches user from database
 *         - Compares password with BCrypt encoder
 *         - Returns Authentication object with User as Principal
 * Step 6: AuthController generates JWT tokens from User
 *         - accessToken (24 hours) - used for API requests
 *         - refreshToken (7 days) - used to get new accessToken
 * Step 7: Backend returns LoginResponse with both tokens
 * Step 8: AuthService stores tokens in localStorage
 * Step 9: AuthService decodes JWT and extracts user info
 * Step 10: AuthService stores user in BehaviorSubject
 * Step 11: LoginComponent receives success, redirects to dashboard
 */

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api';
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    console.log('🔐 AuthService initialized');
  }

  /**
   * STEP 2-7: Login endpoint
   * Sends credentials to backend, receives tokens, stores them
   */
  login(request: LoginRequest): Observable<AuthResponse> {
    console.log('🔑 Step 2: LoginComponent calling authService.login()');
    
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, request).pipe(
      tap(response => {
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        // Decode JWT first (fast, no network)
        this.decodeAndSetUser(response.accessToken);
        // Then fetch real user from DB to get the correct ID
        this.fetchAndSetCurrentUser();
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Login failed:', error);
        return throwError(() => new Error(error.error?.message || 'Login failed'));
      })
    );
  }

  /** Fetch the real user from the backend using the JWT — ensures correct DB id */
  fetchAndSetCurrentUser(): void {
    const token = this.getAccessToken();
    if (!token) return;
    this.http.get<User>(`${this.apiUrl}/users/me`, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: (user) => {
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
        console.log('✅ Real user loaded from DB:', user);
      },
      error: (err) => console.warn('Could not fetch /users/me:', err)
    });
  }

  logout(): void {
    console.log('🚪 Logging out user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.http.post(`${this.apiUrl}/auth/logout`, {}).subscribe();
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    console.log('🔄 Refreshing access token');
    
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/refresh`, { refreshToken }).pipe(
      tap(response => {
        console.log('✅ Access token refreshed');
        localStorage.setItem('accessToken', response.accessToken);
      }),
      catchError((error) => {
        console.error('❌ Token refresh failed:', error);
        this.logout();
        return throwError(() => error);
      })
    );
  }

  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  hasRole(role: string): boolean {
    return this.currentUserSubject.value?.role === role;
  }

  /**
   * STEP 9-10: Decode JWT and store user
   * JWT format: header.payload.signature
   * Payload contains: { id, sub (email), nom, role }
   */
  private decodeAndSetUser(token: string): void {
    try {
      // Extract payload from JWT
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      
      const payload = JSON.parse(jsonPayload);
      console.log('📋 JWT Payload decoded:', payload);
      
      // Map JWT claims to User object
      const user: User = {
        id: payload.id,
        email: payload.sub,      // JWT uses 'sub' for subject (email)
        nom: payload.nom,         // Full name
        role: payload.role,       // User role (ADMIN, EMPLOYE_QUALITE, CLIENT)
        actif: true,
        dateCreation: ''
      };
      
      console.log('✅ Step 10: User extracted from JWT:', user);
      
      localStorage.setItem('currentUser', JSON.stringify(user));
      this.currentUserSubject.next(user);
      
    } catch (error) {
      console.error('❌ Error decoding token', error);
    }
  }

  private getUserFromStorage(): User | null {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }
}
