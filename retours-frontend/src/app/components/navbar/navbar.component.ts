import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService, NotificationDTO } from '../../services/notification.service';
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
            <span class="logo-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
            </span>
            RetourFlow
          </a>
        </div>

        <div class="nav-menu">
          <!-- Notification Bell -->
          <div class="notif-wrap">
            <button class="notif-btn" (click)="toggleNotifications()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              <span *ngIf="unreadCount > 0" class="notif-badge">{{ unreadCount }}</span>
            </button>

            <!-- Dropdown -->
            <div class="notif-dropdown" *ngIf="showNotifications">
              <div class="notif-header">
                <span class="notif-title">Notifications</span>
                <span class="notif-count" *ngIf="unreadCount > 0">{{ unreadCount }} non lue(s)</span>
              </div>
              <div class="notif-list" *ngIf="notifications.length > 0">
                <div class="notif-item" *ngFor="let n of notifications.slice(0, 8)"
                     [class.unread]="!n.lu"
                     (click)="markRead(n)">
                  <div class="notif-dot" [class.dot-warn]="n.type === 'WARNING'" [class.dot-info]="n.type === 'INFO'"></div>
                  <div class="notif-body">
                    <p class="notif-msg">{{ n.titre }}</p>
                    <p class="notif-sub">{{ n.message | slice:0:60 }}{{ n.message.length > 60 ? '…' : '' }}</p>
                    <span class="notif-time">{{ n.dateCreation | date:'dd/MM HH:mm' }}</span>
                  </div>
                </div>
              </div>
              <div class="notif-empty" *ngIf="notifications.length === 0">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/></svg>
                <p>Aucune notification</p>
              </div>
            </div>
          </div>

          <!-- User info -->
          <div class="user-menu">
            <span class="user-name">{{ currentUser?.nom }}</span>
            <span class="user-role">{{ formatRole(currentUser?.role) }}</span>
            <button class="logout-btn" (click)="logout()">Déconnexion</button>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    * { margin: 0; padding: 0; box-sizing: border-box; }

    .navbar {
      background: #fff;
      border-bottom: 1px solid #F3F4F6;
      box-shadow: 0 1px 4px rgba(0,0,0,0.04);
      position: sticky;
      top: 0;
      z-index: 200;
    }
    .navbar-container {
      max-width: 1440px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 60px;
    }
    .logo-text {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #1F2937;
      text-decoration: none;
      font-size: 1.2rem;
      font-weight: 700;
      letter-spacing: -0.3px;
    }
    .logo-icon {
      background: linear-gradient(135deg, #2563EB, #1E40AF);
      width: 30px; height: 30px;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .nav-menu { display: flex; align-items: center; gap: 1.5rem; }

    /* Bell */
    .notif-wrap { position: relative; }
    .notif-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: #6B7280;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 38px; height: 38px;
      border-radius: 50%;
      transition: background 0.15s;
      position: relative;
    }
    .notif-btn:hover { background: #F3F4F6; color: #1F2937; }
    .notif-badge {
      position: absolute;
      top: 2px; right: 2px;
      background: #EF4444;
      color: white;
      border-radius: 50%;
      min-width: 18px; height: 18px;
      display: flex; align-items: center; justify-content: center;
      font-size: 10px; font-weight: 700;
      border: 2px solid white;
    }

    /* Dropdown */
    .notif-dropdown {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      width: 340px;
      background: white;
      border: 1px solid #E5E7EB;
      border-radius: 14px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      z-index: 1000;
      overflow: hidden;
    }
    .notif-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.85rem 1rem;
      border-bottom: 1px solid #F3F4F6;
    }
    .notif-title { font-size: 14px; font-weight: 700; color: #111827; }
    .notif-count { font-size: 12px; color: #3B82F6; font-weight: 600; }
    .notif-list { max-height: 320px; overflow-y: auto; }
    .notif-item {
      display: flex;
      gap: 10px;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #F9FAFB;
      cursor: pointer;
      transition: background 0.1s;
    }
    .notif-item:hover { background: #F9FAFB; }
    .notif-item.unread { background: #EFF6FF; }
    .notif-item.unread:hover { background: #DBEAFE; }
    .notif-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 5px;
      background: #D1D5DB;
    }
    .dot-warn { background: #F59E0B; }
    .dot-info { background: #3B82F6; }
    .notif-body { flex: 1; min-width: 0; }
    .notif-msg { font-size: 13px; font-weight: 600; color: #111827; margin: 0 0 2px; }
    .notif-sub { font-size: 12px; color: #6B7280; margin: 0 0 3px; }
    .notif-time { font-size: 11px; color: #9CA3AF; }
    .notif-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 2rem;
      color: #9CA3AF;
      font-size: 13px;
    }

    /* User */
    .user-menu {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-left: 1rem;
      border-left: 1px solid #E5E7EB;
    }
    .user-name { font-weight: 600; color: #1F2937; font-size: 0.875rem; }
    .user-role {
      font-size: 0.72rem;
      font-weight: 500;
      background: #F3F4F6;
      color: #4B5563;
      padding: 0.2rem 0.6rem;
      border-radius: 20px;
    }
    .logout-btn {
      background: #F3F4F6;
      border: 1px solid #E5E7EB;
      color: #1F2937;
      padding: 0.4rem 0.9rem;
      border-radius: 40px;
      cursor: pointer;
      font-weight: 500;
      font-size: 0.8rem;
      transition: all 0.15s;
    }
    .logout-btn:hover { background: #E5E7EB; }
  `]
})
export class NavbarComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  unreadCount = 0;
  showNotifications = false;
  notifications: NotificationDTO[] = [];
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
      this.loadNotifications();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadNotifications(): void {
    if (!this.currentUser) return;
    this.notificationService.getUserNotifications(this.currentUser.id).subscribe({
      next: (notifs) => {
        this.notifications = notifs.sort((a, b) =>
          new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime()
        );
      },
      error: () => {}
    });
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) this.loadNotifications();
  }

  markRead(n: NotificationDTO): void {
    if (n.lu) return;
    this.notificationService.markAsRead(n.id).subscribe({
      next: () => {
        n.lu = true;
        this.unreadCount = Math.max(0, this.unreadCount - 1);
        this.notificationService.loadUnreadCount(this.currentUser!.id);
      },
      error: () => {}
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notif-wrap')) {
      this.showNotifications = false;
    }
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