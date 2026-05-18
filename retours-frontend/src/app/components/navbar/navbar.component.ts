import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models';
// notifications moved to page top-bar

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: ``,
  styles: []
})
export class NavbarComponent implements OnInit {
  currentUser: User | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getDashboardRoute(): string {
    if (!this.currentUser) return '/login';
    switch (this.currentUser.role) {
      case 'ADMIN': return '/admin';
      case 'EMPLOYE_QUALITE': return '/returns';
      case 'CLIENT': return '/dashboard';
      default: return '/login';
    }
  }

  formatRole(role: string | undefined): string {
    if (!role) return '';
    const roles: Record<string, string> = {
      ADMIN: 'Admin',
      EMPLOYE_QUALITE: 'Qualité',
      CLIENT: 'Client'
    };
    return roles[role] || role;
  }
}