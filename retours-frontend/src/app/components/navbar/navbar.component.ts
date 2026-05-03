import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { User } from '../../models';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="navbar-container">
        <div class="logo">
          <a [routerLink]="getDashboardRoute()" class="logo-text">
            <span class="logo-icon">⟳</span>
            RetourFlow
          </a>
        </div>

        <div class="nav-menu">
          <div class="notifications">
            <button class="notification-btn" (click)="toggleNotifications()">
              <i class="fas fa-bell"></i>
              <span *ngIf="unreadCount > 0" class="notification-badge">{{ unreadCount }}</span>
            </button>
            <div *ngIf="showNotifications" class="notification-dropdown">
              <p class="notification-empty">Aucune notification non lue</p>
            </div>
          </div>

          <div class="user-menu">
            <span class="user-name">{{ currentUser?.nom }}</span>
            <span class="user-role">{{ formatRole(currentUser?.role) }}</span>
            <button class="logout-btn" (click)="logout()">
              <i class="fas fa-sign-out-alt"></i> Déconnexion
            </button>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .navbar {
      background: #FFFFFF;
      border-bottom: 1px solid #F3F4F6;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .navbar-container {
      max-width: 1440px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 70px;
    }

    .logo {
      display: flex;
      align-items: center;
    }

    .logo-text {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #1F2937;
      text-decoration: none;
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: -0.3px;
      transition: opacity 0.2s;
    }

    .logo-icon {
      background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%);
      width: 32px;
      height: 32px;
      border-radius: 10px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 1.1rem;
    }

    .logo-text:hover {
      opacity: 0.8;
    }

    .nav-menu {
      display: flex;
      align-items: center;
      gap: 2rem;
    }

    .notifications {
      position: relative;
    }

    .notification-btn {
      background: transparent;
      border: none;
      cursor: pointer;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      position: relative;
      color: #6B7280;
      font-size: 1.3rem;
    }

    .notification-btn:hover {
      color: #2563EB;
    }

    .notification-badge {
      position: absolute;
      top: -8px;
      right: -10px;
      background: #EF4444;
      color: white;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.7rem;
      font-weight: 700;
    }

    .notification-dropdown {
      position: absolute;
      top: 100%;
      right: 0;
      background: white;
      border-radius: 1rem;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.02);
      min-width: 280px;
      margin-top: 0.75rem;
      z-index: 1000;
      border: 1px solid #F3F4F6;
    }

    .notification-empty {
      padding: 1rem;
      text-align: center;
      color: #9CA3AF;
      font-size: 0.85rem;
      margin: 0;
    }

    .user-menu {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding-left: 1rem;
      border-left: 1px solid #E5E7EB;
    }

    .user-name {
      font-weight: 600;
      color: #1F2937;
      font-size: 0.9rem;
    }

    .user-role {
      font-size: 0.75rem;
      font-weight: 500;
      background: #F3F4F6;
      color: #4B5563;
      padding: 0.25rem 0.7rem;
      border-radius: 20px;
    }

    .logout-btn {
      background: #F3F4F6;
      border: 1px solid #E5E7EB;
      color: #1F2937;
      padding: 0.5rem 1rem;
      border-radius: 40px;
      cursor: pointer;
      font-weight: 500;
      font-size: 0.8rem;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .logout-btn i {
      font-size: 0.8rem;
    }

    .logout-btn:hover {
      background: #E5E7EB;
      border-color: #D1D5DB;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .navbar-container {
        padding: 0 1rem;
        height: 60px;
      }
      .logo-text {
        font-size: 1.1rem;
      }
      .nav-menu {
        gap: 1rem;
      }
      .user-menu {
        gap: 0.6rem;
        padding-left: 0.6rem;
      }
      .user-name {
        font-size: 0.8rem;
      }
      .user-role {
        font-size: 0.65rem;
        padding: 0.2rem 0.5rem;
      }
      .logout-btn {
        padding: 0.35rem 0.8rem;
        font-size: 0.7rem;
      }
    }
  `]
})
export class NavbarComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  unreadCount = 0;
  showNotifications = false;
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      this.notificationService.unreadCount$
        .pipe(takeUntil(this.destroy$))
        .subscribe(count => (this.unreadCount = count));
      this.notificationService.loadUnreadCount(this.currentUser.id);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
  }

  getDashboardRoute(): string {
    if (!this.currentUser) return '/login';
    switch (this.currentUser.role) {
      case 'ADMIN':
        return '/admin';
      case 'EMPLOYE_QUALITE':
        return '/returns';
      case 'CLIENT':
        return '/dashboard';
      default:
        return '/login';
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