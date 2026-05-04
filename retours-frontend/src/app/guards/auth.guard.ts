import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return false;
    }

    // Check if route requires specific role
    if (route.data['roles']) {
      const currentUser = this.authService.getCurrentUser();
      if (currentUser && route.data['roles'].includes(currentUser.role)) {
        return true;
      }
      // Redirect to appropriate dashboard based on user role
      this.redirectToRoleDashboard(currentUser?.role);
      return false;
    }

    return true;
  }

  private redirectToRoleDashboard(role?: string): void {
    switch (role) {
      case 'ADMIN':
        this.router.navigate(['/admin']);
        break;
      case 'EMPLOYE_QUALITE':
        this.router.navigate(['/returns']);
        break;
      case 'CLIENT':
        this.router.navigate(['/dashboard']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}
