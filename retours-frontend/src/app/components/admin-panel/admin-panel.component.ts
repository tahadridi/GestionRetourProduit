import { Component, ElementRef, OnInit, ViewChild, ChangeDetectorRef, NgZone, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ProductApiService, ProductDTO } from '../../services/product-api.service';
import { UploadService } from '../../services/upload.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { PurchaseService } from '../../services/purchase.service';
import { ReclamationService, ReclamationDTO } from '../../services/reclamation.service';
import { NotificationService, NotificationDTO } from '../../services/notification.service';
import { CalendarEventService, CalendarEventDTO } from '../../services/calendar-event.service';
import { ReturnsService } from '../../services/returns.service';
import { ReviewService, ProductReview } from '../../services/review.service';
import { User } from '../../models';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="shell">

  <!-- ═══ SIDEBAR (light with navy accents) ═══════════════════════ -->
  <aside class="sidebar" [class.collapsed]="sidebarCollapsed">
    <div class="sb-logo">
      <div class="sb-logo-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#1E3A8A"/>
          <path d="M2 17l10 5 10-5" stroke="#1E3A8A" stroke-width="2" fill="none"/>
          <path d="M2 12l10 5 10-5" stroke="#3B82F6" stroke-width="2" fill="none"/>
        </svg>
      </div>
      <span class="sb-logo-text" *ngIf="!sidebarCollapsed">  Dashboard Admin</span>
      <button class="sb-collapse-btn" (click)="sidebarCollapsed = !sidebarCollapsed">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline *ngIf="!sidebarCollapsed" points="15 18 9 12 15 6"/>
          <polyline *ngIf="sidebarCollapsed" points="9 18 15 12 9 6"/>
        </svg>
      </button>
    </div>

    <div class="sb-search" *ngIf="!sidebarCollapsed">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input placeholder="Search..." [(ngModel)]="sidebarSearch" />
    </div>

    <nav class="sb-nav">
      <div class="sb-section-label" *ngIf="!sidebarCollapsed">DASHBOARDS</div>
      <button class="sb-item" [class.active]="activeTab === 'dashboard'" (click)="activeTab = 'dashboard'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
        <span *ngIf="!sidebarCollapsed">Dashboard</span>
      </button>
      <button class="sb-item" [class.active]="activeTab === 'analytics'" (click)="activeTab = 'analytics'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
        <span *ngIf="!sidebarCollapsed">Analytics</span>
      </button>

      <div class="sb-section-label" *ngIf="!sidebarCollapsed">APPS</div>
      <button class="sb-item" [class.active]="activeTab === 'users'" (click)="activeTab = 'users'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        <span *ngIf="!sidebarCollapsed">Utilisateurs</span>
      </button>
      <button class="sb-item" [class.active]="activeTab === 'products'" (click)="activeTab = 'products'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        <span *ngIf="!sidebarCollapsed">Produits</span>
      </button>
      <button class="sb-item" [class.active]="activeTab === 'calendar'" (click)="activeTab = 'calendar'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span *ngIf="!sidebarCollapsed">Calendrier</span>
      </button>
      <button class="sb-item" [class.active]="activeTab === 'reclamations'" (click)="activeTab = 'reclamations'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span *ngIf="!sidebarCollapsed">Réclamations</span>
        <span class="sb-badge" *ngIf="!sidebarCollapsed && reclamationsCount > 0">{{ reclamationsCount }}</span>
      </button>
      <button class="sb-item" [class.active]="activeTab === 'reports'" (click)="activeTab = 'reports'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <span *ngIf="!sidebarCollapsed">Rapports</span>
      </button>
      
    </nav>

    <div class="sb-user" *ngIf="!sidebarCollapsed && currentUser">
      <div class="sb-user-av">{{ getUserInitials(currentUser.nom) }}</div>
      <div class="sb-user-info">
        <span class="sb-user-name">{{ currentUser.nom }}</span>
        <span class="sb-user-role">{{ getRoleDisplayName(currentUser.role) }}</span>
      </div>
      <button class="sb-logout-btn" title="Déconnexion" (click)="logout()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
      </button>
    </div>
  </aside>

  <!-- ═══ MAIN ═══════════════════════════════════════════════════════ -->
  <div class="main-wrap">

    <!-- Top bar -->
    <header class="topbar">
      <div class="topbar-left">
        <div class="breadcrumb">
          <span class="bc-root">Home</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          <span class="bc-current">{{ tabLabel }}</span>
        </div>
      </div>
      <div class="topbar-right">
        <button class="tb-btn" title="Rechercher" (click)="activeTab = 'users'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </button>
        <button class="tb-btn notif" title="Notifications" (click)="activeTab = 'reclamations'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <span class="notif-dot" *ngIf="reclamationsCount > 0"></span>
          <span class="notif-count" *ngIf="reclamationsCount > 0">{{ reclamationsCount }}</span>
        </button>
        <button class="tb-btn" title="Calendrier" (click)="activeTab = 'calendar'">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        </button>
        <div class="tb-avatar" *ngIf="currentUser">{{ getUserInitials(currentUser.nom) }}</div>
      </div>
    </header>

    <!-- ═══════════ DASHBOARD TAB ═══════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'dashboard'">

      <!-- Welcome + Stats row -->
      <div class="grid-welcome">
        <!-- Welcome card (navy gradient) -->
        <div class="card card-welcome">
          <div class="welcome-text">
            <p class="welcome-sub">Bienvenue 👋</p>
            <h2 class="welcome-name">Administrateur</h2>
            <p class="welcome-desc">Gérez votre plateforme depuis ce tableau de bord central</p>
            <div class="welcome-stats">
              <div class="ws-item">
                <span class="ws-label">Utilisateurs</span>
                <span class="ws-val">{{ users.length }}</span>
              </div>
              <div class="ws-item">
                <span class="ws-label">Produits</span>
                <span class="ws-val">{{ products.length }}</span>
              </div>
            </div>
          </div>
          <div class="welcome-art">
            <svg viewBox="0 0 160 160" width="140" height="140">
              <circle cx="80" cy="80" r="70" fill="rgba(255,255,255,0.08)"/>
              <circle cx="80" cy="80" r="50" fill="rgba(255,255,255,0.1)"/>
              <circle cx="80" cy="80" r="30" fill="rgba(255,255,255,0.15)"/>
              <circle cx="80" cy="80" r="10" fill="white" opacity="0.9"/>
              <line x1="80" y1="10" x2="80" y2="70" stroke="white" stroke-width="2" stroke-dasharray="4 3" opacity="0.5"/>
              <circle cx="80" cy="8" r="5" fill="#1E3A8A"/>
              <polygon points="78,45 82,45 80,55" fill="#1E3A8A" opacity="0.8"/>
            </svg>
          </div>
        </div>

        <!-- Mini KPI cards -->
        <div class="card card-kpi teal">
          <div class="kpi-head">
            <span class="kpi-label">Utilisateurs actifs</span>
            <div class="kpi-icon teal">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
          </div>
          <div class="kpi-value">{{ getActiveCount() }}</div>
          <div class="kpi-spark">
            <svg viewBox="0 0 80 30" width="80" height="30">
              <polyline points="0,25 15,18 30,22 45,10 60,14 75,5" fill="none" stroke="#1E3A8A" stroke-width="2"/>
              <polyline points="0,25 15,18 30,22 45,10 60,14 75,5 75,30 0,30" fill="#1E3A8A" opacity="0.1"/>
            </svg>
          </div>
          
        </div>

        <div class="card card-kpi pink">
          <div class="kpi-head">
            <span class="kpi-label">Total produits</span>
            <div class="kpi-icon pink">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
            </div>
          </div>
          <div class="kpi-value">{{ products.length }}</div>
          <div class="kpi-bars">
            <div class="bar-mini" style="height:16px"></div>
            <div class="bar-mini" style="height:22px"></div>
            <div class="bar-mini" style="height:12px"></div>
            <div class="bar-mini" style="height:28px"></div>
            <div class="bar-mini" style="height:18px"></div>
            <div class="bar-mini" style="height:24px"></div>
          </div>
        
        </div>

        <div class="card card-kpi green kpi-clickable" (click)="openPurchasesModal()">
          <div class="kpi-head">
            <span class="kpi-label">Revenu total</span>
            <div class="kpi-icon green">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
          </div>
          <div class="kpi-value">{{ totalRevenue | number:'1.2-2' }} TND</div>
          <div class="kpi-trend up">
            {{ totalPurchases }} achats
            <span class="kpi-click-hint">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              Voir détails
            </span>
          </div>
        </div>
      </div>

      <!-- Bottom 3 cards -->
      <div class="grid-bottom">
        <div class="card card-perf">
          <h3 class="card-title">Retours produits</h3>
          <p class="card-sub">Statistiques globales</p>
          <div class="perf-center">
            <svg viewBox="0 0 120 120" width="110" height="110">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#F3F4F6" stroke-width="10"/>
              <circle cx="60" cy="60" r="50" fill="none" stroke="#1E3A8A" stroke-width="10"
                [attr.stroke-dasharray]="getReturnStrokeDasharray('INITIE')" stroke-linecap="round" transform="rotate(-90 60 60)"/>
              <circle cx="60" cy="60" r="36" fill="none" stroke="#3B82F6" stroke-width="8"
                [attr.stroke-dasharray]="getReturnStrokeDasharray('APPROUVE')" stroke-linecap="round" transform="rotate(-90 60 60)"/>
              <circle cx="60" cy="60" r="22" fill="none" stroke="#0891B2" stroke-width="6"
                [attr.stroke-dasharray]="getReturnStrokeDasharray('REJETE')" stroke-linecap="round" transform="rotate(-90 60 60)"/>
              <text x="60" y="55" text-anchor="middle" font-size="18" font-weight="700" fill="#1F2937">{{ totalReturns }}</text>
              <text x="60" y="70" text-anchor="middle" font-size="9" fill="#9CA3AF">retours</text>
            </svg>
          </div>
          <div class="perf-metrics">
            <div class="pm-row"><div class="pm-dot purple"></div><span class="pm-label">Initiés</span><span class="pm-val">{{ returnsInitie }}</span></div>
            <div class="pm-row"><div class="pm-dot pink"></div><span class="pm-label">Approuvés</span><span class="pm-val">{{ returnsApprouve }}</span></div>
            <div class="pm-row"><div class="pm-dot teal"></div><span class="pm-label">Rejetés</span><span class="pm-val">{{ returnsRejete }}</span></div>
          </div>
        </div>

        <div class="card card-customers">
          <div class="cust-head"><div><h3 class="card-title">Utilisateurs</h3><p class="card-sub">7 derniers jours</p></div></div>
          <div class="cust-chart">
            <svg viewBox="0 0 240 80" preserveAspectRatio="none" width="100%" height="80">
              <defs><linearGradient id="custGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1E3A8A" stop-opacity="0.3"/><stop offset="100%" stop-color="#1E3A8A" stop-opacity="0"/></linearGradient></defs>
              <polyline points="0,70 30,55 60,60 90,35 120,45 150,25 180,30 210,15 240,20" fill="none" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round"/>
              <polyline points="0,70 30,55 60,60 90,35 120,45 150,25 180,30 210,15 240,20 240,80 0,80" fill="url(#custGrad)"/>
            </svg>
          </div>
          <div class="cust-range">01 Avr — 14 Avr</div>
          <div class="cust-stats"><div class="cs-item"><span class="cs-val">{{ users.length }}</span><span class="cs-label">Total utilisateurs</span></div><div class="cs-divider"></div><div class="cs-item"><span class="cs-val">{{ getActiveCount() }}</span><span class="cs-label">Actifs</span></div></div>
        </div>

        <div class="card card-sales">
          <h3 class="card-title">Vue d'ensemble</h3>
          <p class="card-sub">Répartition des rôles</p>
          <div class="sales-donut">
            <svg viewBox="0 0 160 160" width="140" height="140">
              <circle cx="80" cy="80" r="60" fill="none" stroke="#1E3A8A" stroke-width="22" stroke-dasharray="282" stroke-dashoffset="70" transform="rotate(-90 80 80)"/>
              <circle cx="80" cy="80" r="60" fill="none" stroke="#3B82F6" stroke-width="22" stroke-dasharray="282" stroke-dashoffset="212" transform="rotate(30 80 80)"/>
              <circle cx="80" cy="80" r="60" fill="none" stroke="#0891B2" stroke-width="22" stroke-dasharray="282" stroke-dashoffset="240" transform="rotate(130 80 80)"/>
              <circle cx="80" cy="80" r="60" fill="none" stroke="#F59E0B" stroke-width="22" stroke-dasharray="282" stroke-dashoffset="258" transform="rotate(196 80 80)"/>
              <circle cx="80" cy="80" r="44" fill="white"/>
              <text x="80" y="75" text-anchor="middle" font-size="20" font-weight="700" fill="#1F2937">{{ users.length }}</text>
              <text x="80" y="90" text-anchor="middle" font-size="9" fill="#9CA3AF">utilisateurs</text>
            </svg>
          </div>
          <div class="sales-legend">
            <div class="sl-row"><div class="sl-dot" style="background:#1E3A8A"></div><span>Admin</span><span class="sl-pct">{{ getAdminPct() }}%</span></div>
            <div class="sl-row"><div class="sl-dot" style="background:#3B82F6"></div><span>Qualité</span><span class="sl-pct">{{ getQualitePct() }}%</span></div>
            <div class="sl-row"><div class="sl-dot" style="background:#0891B2"></div><span>Client</span><span class="sl-pct">{{ getClientPct() }}%</span></div>
          </div>
        </div>
      </div>
      <div style="margin-top:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">
        <div style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;padding:14px 14px 8px;box-shadow:0 1px 2px rgba(0,0,0,0.04)">
          <h4 style="margin:0 0 10px 0">Top produits achetés</h4>
          <div *ngIf="topPurchasedProducts.length === 0" style="color:#6B7280">Aucune donnée</div>
          <div *ngFor="let t of topPurchasedProducts" style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #F3F4F6">
            <div style="width:44px;height:44px;background:#F3F4F6;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0">
              <img *ngIf="t.imageUrl; else adminPurchasedFallback" [src]="t.imageUrl" [alt]="t.productName" style="width:100%;height:100%;object-fit:cover;display:block" />
              <ng-template #adminPurchasedFallback>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
              </ng-template>
            </div>
            <div style="flex:1">
              <div style="font-weight:600">{{ t.productName }}</div>
              <div style="font-size:12px;color:#6B7280">{{ t.productCode }}</div>
            </div>
            <div style="text-align:right"><div style="font-weight:700">{{ t.count }}</div><div style="font-size:12px;color:#6B7280">achats</div></div>
          </div>
        </div>
        <div style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;padding:14px 14px 8px;box-shadow:0 1px 2px rgba(0,0,0,0.04)">
          <h4 style="margin:0 0 10px 0">Top retours produits</h4>
          <div *ngIf="topReturnedProducts.length === 0" style="color:#6B7280">Aucune donnée</div>
          <div *ngFor="let t of topReturnedProducts" style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #F3F4F6">
            <div style="width:44px;height:44px;background:#FEEDEE;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0">
              <img *ngIf="t.imageUrl; else adminReturnedFallback" [src]="t.imageUrl" [alt]="t.productName" style="width:100%;height:100%;object-fit:cover;display:block" />
              <ng-template #adminReturnedFallback>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
              </ng-template>
            </div>
            <div style="flex:1">
              <div style="font-weight:600">{{ t.productName }}</div>
              <div style="font-size:12px;color:#6B7280">{{ t.productCode }}</div>
            </div>
            <div style="text-align:right"><div style="font-weight:700">{{ t.returns }}</div><div style="font-size:12px;color:#6B7280">retours</div></div>
          </div>
        </div>
      </div>
    </main>

    <!-- ═══════════ ANALYTICS TAB ════════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'analytics'">
      <div class="page-head"><h2>Analytique avancée</h2><p>Données en temps réel de votre plateforme</p></div>

      <!-- KPI Cards — real data -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="sc-icon" style="background:#EFF6FF;color:#1E3A8A">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
          </div>
          <div class="sc-body">
            <span class="sc-label">Total retours</span>
            <span class="sc-val">{{ totalReturns }}</span>
            <span class="sc-trend up">{{ returnsInitie }} en attente</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="sc-icon" style="background:#D1FAE5;color:#059669">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="sc-body">
            <span class="sc-label">Retours approuvés</span>
            <span class="sc-val">{{ returnsApprouve }}</span>
            <span class="sc-trend up">{{ getApprovalRate() }}% taux d'approbation</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="sc-icon" style="background:#FEF3C7;color:#D97706">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div class="sc-body">
            <span class="sc-label">Revenu total</span>
            <span class="sc-val">{{ totalRevenue | number:'1.2-2' }} TND</span>
            <span class="sc-trend up">{{ totalPurchases }} achats</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="sc-icon" style="background:#FCE7F3;color:#BE185D">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div class="sc-body">
            <span class="sc-label">Réclamations</span>
            <span class="sc-val">{{ reclamations.length }}</span>
            <span class="sc-trend" [class.up]="reclamationsCount === 0" [class.down]="reclamationsCount > 0">{{ reclamationsCount }} en attente</span>
          </div>
        </div>
      </div>

      <!-- Two column layout -->
      <div class="analytics-charts">

        <!-- Returns breakdown table -->
        <div class="card chart-big">
          <div class="revenue-head">
            <div><h3 class="card-title">Répartition des retours par statut</h3><p class="card-sub">Tous les retours enregistrés</p></div>
          </div>
          <div class="analytics-breakdown">
            <div class="breakdown-row">
              <div class="breakdown-label"><span class="bd-dot" style="background:#6B7280"></span>Initiés</div>
              <div class="breakdown-bar-wrap"><div class="breakdown-bar" [style.width]="getReturnPct('INITIE') + '%'" style="background:#6B7280"></div></div>
              <div class="breakdown-count">{{ countByReturnStatus('INITIE') }}</div>
            </div>
            <div class="breakdown-row">
              <div class="breakdown-label"><span class="bd-dot" style="background:#F59E0B"></span>En attente qualité</div>
              <div class="breakdown-bar-wrap"><div class="breakdown-bar" [style.width]="getReturnPct('EN_ATTENTE_QUALITE') + '%'" style="background:#F59E0B"></div></div>
              <div class="breakdown-count">{{ countByReturnStatus('EN_ATTENTE_QUALITE') }}</div>
            </div>
            <div class="breakdown-row">
              <div class="breakdown-label"><span class="bd-dot" style="background:#059669"></span>Approuvés</div>
              <div class="breakdown-bar-wrap"><div class="breakdown-bar" [style.width]="getReturnPct('APPROUVE') + '%'" style="background:#059669"></div></div>
              <div class="breakdown-count">{{ countByReturnStatus('APPROUVE') }}</div>
            </div>
            <div class="breakdown-row">
              <div class="breakdown-label"><span class="bd-dot" style="background:#DC2626"></span>Rejetés</div>
              <div class="breakdown-bar-wrap"><div class="breakdown-bar" [style.width]="getReturnPct('REJETE') + '%'" style="background:#DC2626"></div></div>
              <div class="breakdown-count">{{ countByReturnStatus('REJETE') }}</div>
            </div>
            <div class="breakdown-row">
              <div class="breakdown-label"><span class="bd-dot" style="background:#1E3A8A"></span>Traités</div>
              <div class="breakdown-bar-wrap"><div class="breakdown-bar" [style.width]="getReturnPct('TRAITE') + '%'" style="background:#1E3A8A"></div></div>
              <div class="breakdown-count">{{ countByReturnStatus('TRAITE') }}</div>
            </div>
            <div *ngIf="totalReturns === 0" class="no-data-msg">Aucun retour enregistré</div>
          </div>
        </div>

        <!-- Users & Reclamations donut -->
        <div class="card chart-sm">
          <h3 class="card-title">Répartition des utilisateurs</h3>
          <p class="card-sub">Par rôle</p>
          <div class="donut-wrap">
            <svg viewBox="0 0 120 120" width="120" height="120">
              <circle cx="60" cy="60" r="46" fill="none" stroke="#F3F4F6" stroke-width="14"/>
              <!-- Admin segment -->
              <circle cx="60" cy="60" r="46" fill="none" stroke="#1E3A8A" stroke-width="14"
                [attr.stroke-dasharray]="getRoleDonutDash('ADMIN')"
                [attr.stroke-dashoffset]="getRoleDonutOffset('ADMIN')"
                transform="rotate(-90 60 60)"/>
              <!-- Qualité segment -->
              <circle cx="60" cy="60" r="46" fill="none" stroke="#3B82F6" stroke-width="14"
                [attr.stroke-dasharray]="getRoleDonutDash('EMPLOYE_QUALITE')"
                [attr.stroke-dashoffset]="getRoleDonutOffset('EMPLOYE_QUALITE')"
                transform="rotate(-90 60 60)"/>
              <!-- Client segment -->
              <circle cx="60" cy="60" r="46" fill="none" stroke="#0891B2" stroke-width="14"
                [attr.stroke-dasharray]="getRoleDonutDash('CLIENT')"
                [attr.stroke-dashoffset]="getRoleDonutOffset('CLIENT')"
                transform="rotate(-90 60 60)"/>
              <text x="60" y="56" text-anchor="middle" font-size="18" font-weight="700" fill="#1F2937">{{ users.length }}</text>
              <text x="60" y="70" text-anchor="middle" font-size="9" fill="#9CA3AF">utilisateurs</text>
            </svg>
          </div>
          <div class="donut-legend">
            <div class="dl-row"><span class="dl-dot" style="background:#1E3A8A"></span><span>Admin</span><span class="dl-count">{{ countByRole('ADMIN') }}</span></div>
            <div class="dl-row"><span class="dl-dot" style="background:#3B82F6"></span><span>Qualité</span><span class="dl-count">{{ countByRole('EMPLOYE_QUALITE') }}</span></div>
            <div class="dl-row"><span class="dl-dot" style="background:#0891B2"></span><span>Client</span><span class="dl-count">{{ countByRole('CLIENT') }}</span></div>
          </div>

          <!-- Reclamations summary -->
          <div class="rec-summary">
            <div class="rec-sum-title">Réclamations</div>
            <div class="rec-sum-row"><span>Ouvertes</span><span class="rec-badge pending">{{ countByReclamationStatus('OUVERTE') }}</span></div>
            <div class="rec-sum-row"><span>En cours</span><span class="rec-badge pending">{{ countByReclamationStatus('EN_COURS') }}</span></div>
            <div class="rec-sum-row"><span>Résolues</span><span class="rec-badge resolved">{{ countByReclamationStatus('RESOLUE') }}</span></div>
          </div>
        </div>
      </div>

      <!-- Products & Purchases summary -->
      <div class="card" style="margin-top:16px">
        <div class="revenue-head" style="margin-bottom:1rem">
          <div><h3 class="card-title">Résumé des achats</h3><p class="card-sub">{{ totalPurchases }} transaction(s) enregistrée(s)</p></div>
          <div style="text-align:right">
            <div style="font-size:22px;font-weight:700;color:#1E3A8A">{{ totalRevenue | number:'1.2-2' }} TND</div>
            <div style="font-size:12px;color:#6B7280">Revenu total</div>
          </div>
        </div>
        <div class="stats-row" style="margin-bottom:0">
          <div class="stat-card" style="border:1px solid #E5E7EB">
            <div class="sc-icon" style="background:#EFF6FF;color:#1E3A8A">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
            </div>
            <div class="sc-body"><span class="sc-label">Produits catalogue</span><span class="sc-val">{{ products.length }}</span></div>
          </div>
          <div class="stat-card" style="border:1px solid #E5E7EB">
            <div class="sc-icon" style="background:#D1FAE5;color:#059669">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            <div class="sc-body"><span class="sc-label">Utilisateurs actifs</span><span class="sc-val">{{ getActiveCount() }}</span></div>
          </div>
          <div class="stat-card" style="border:1px solid #E5E7EB">
            <div class="sc-icon" style="background:#FEE2E2;color:#DC2626">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            </div>
            <div class="sc-body"><span class="sc-label">Retours rejetés</span><span class="sc-val">{{ returnsRejete }}</span></div>
          </div>
          <div class="stat-card" style="border:1px solid #E5E7EB">
            <div class="sc-icon" style="background:#FEF3C7;color:#D97706">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <div class="sc-body"><span class="sc-label">Réclamations en attente</span><span class="sc-val">{{ reclamationsCount }}</span></div>
          </div>
        </div>
      </div>
    </main>

    <!-- ═══════════ USERS TAB ════════════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'users'">
      <div class="page-head"><div><h2>Gestion des utilisateurs</h2><p>{{ users.length }} utilisateur(s) enregistré(s)</p></div><button class="btn-primary" (click)="createUser()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>Nouvel utilisateur</button></div>

      <div class="table-controls"><div class="search-box"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" placeholder="Rechercher par nom ou email..." [(ngModel)]="userSearchTerm" /></div><div class="filter-group"><select [(ngModel)]="userFilterRole"><option value="all">Tous les rôles</option><option value="ADMIN">Administrateur</option><option value="EMPLOYE_QUALITE">Employé Qualité</option><option value="CLIENT">Client</option></select><select [(ngModel)]="userFilterStatus"><option value="all">Tous les statuts</option><option value="active">Actifs</option><option value="inactive">Inactifs</option></select></div></div>

      <div *ngIf="loadingUsers" class="loading-wrap"><div class="spinner"></div><p>Chargement...</p></div>
      <div *ngIf="!loadingUsers && users.length === 0" class="empty-wrap"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><p>Aucun utilisateur trouvé</p><button class="btn-primary" (click)="createUser()">Ajouter le premier utilisateur</button></div>

      <div class="table-container" *ngIf="!loadingUsers && users.length > 0">
        <table class="users-table"><thead><tr><th>Utilisateur</th><th>Email</th><th>Rôle</th><th>Statut</th><th>Date création</th><th>Actions</th></tr></thead>
          <tbody><tr *ngFor="let user of filteredUsers"><td><div class="user-cell"><div class="table-avatar" [class.active]="user.actif">{{ getUserInitials(user.nom) }}</div><span class="user-name">{{ user.nom }}</span></div></td><td>{{ user.email }}</td><td><span class="role-badge" [ngClass]="getRoleCssClass(user.role)">{{ getRoleDisplayName(user.role) }}</span></td><td><div class="status-cell"><div class="status-dot" [class.active]="user.actif"></div>{{ user.actif ? 'Actif' : 'Inactif' }}</div></td><td>{{ user.dateCreation | date:'dd/MM/yyyy' }}</td><td><div class="table-actions"><button class="action-btn edit" (click)="editUser(user.id)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>Modifier</button><button class="action-btn deactivate" (click)="deactivateUser(user.id)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>{{ user.actif ? 'Désactiver' : 'Activer' }}</button><button class="action-btn delete" (click)="deleteUser(user.id)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>Supprimer</button></div></td></tr></tbody>
        </table>
        <div *ngIf="filteredUsers.length === 0" class="no-results"><p>Aucun utilisateur ne correspond aux critères de recherche</p></div>
      </div>

      <div class="modal-overlay" *ngIf="userModalVisible" (click)="cancelUserEdit()"><div class="modal-card" (click)="$event.stopPropagation()"><div class="modal-header"><h3>{{ userModalTitle }}</h3><button class="modal-close" (click)="cancelUserEdit()">×</button></div><div class="modal-body" *ngIf="editingUser"><div class="form-group"><label>Nom complet *</label><input [(ngModel)]="editingUser.nom" placeholder="Jean Dupont" /></div><div class="form-group"><label>Email *</label><input type="email" [(ngModel)]="editingUser.email" placeholder="jean@example.com" /></div><div class="form-group"><label>Rôle *</label><select [(ngModel)]="editingUser.role"><option value="ADMIN">Administrateur</option><option value="EMPLOYE_QUALITE">Employé Qualité</option><option value="CLIENT">Client</option></select></div><div class="form-group"><label class="checkbox-label"><input type="checkbox" [(ngModel)]="editingUser.actif" /><span>Compte actif</span></label></div></div><div class="modal-footer"><button class="btn-secondary" (click)="cancelUserEdit()">Annuler</button><button class="btn-primary" (click)="saveUser()">{{ editingUser?.id === 0 ? 'Créer' : 'Enregistrer' }}</button></div></div></div>
    </main>

    <!-- ═══════════ PRODUCTS TAB ════════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'products'">
      <div class="page-head"><div><h2>Catalogue produits</h2><p>{{ products.length }} produit(s) dans le catalogue</p></div><button class="btn-primary" (click)="openProductForm()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>Nouveau produit</button></div>

      <div *ngIf="productFormVisible" class="product-form-card"><div class="pf-head"><h4>{{ editingProductId ? 'Modifier le produit' : 'Créer un produit' }}</h4><button class="icon-btn" (click)="closeProductForm()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div><div class="pf-grid"><div class="field"><label>Code *</label><input [(ngModel)]="productForm.code" placeholder="PRD-2026-000123"/></div><div class="field"><label>Nom *</label><input [(ngModel)]="productForm.nom" placeholder="Nom du produit"/></div><div class="field full"><label>Description</label><textarea [(ngModel)]="productForm.description" rows="3" placeholder="Description…"></textarea></div><div class="field"><label>Prix (TND)</label><input type="number" step="0.01" [(ngModel)]="productForm.prix"/></div><div class="field"><label>Stock initial</label><input type="number" min="0" [(ngModel)]="productForm.stockActuel"/></div><div class="field full"><label>Image produit</label><div class="file-drop" (click)="productFileInput.click()"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span>{{ selectedProductFile ? selectedProductFile.name : 'Cliquez pour ajouter une image' }}</span><input #productFileInput type="file" accept="image/*" style="display:none" (change)="onProductFileSelected($event)"/></div></div></div><div class="pf-actions"><button class="btn-primary" (click)="saveProduct()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>{{ editingProductId ? 'Mettre à jour' : 'Créer le produit' }}</button><button class="btn-ghost" (click)="resetProductForm()">Réinitialiser</button></div><div *ngIf="productMessage" class="form-msg">{{ productMessage }}</div></div>

      <div *ngIf="loadingProducts" class="loading-wrap"><div class="spinner"></div><p>Chargement...</p></div>
      <div *ngIf="!loadingProducts && products.length === 0 && !productFormVisible" class="empty-wrap"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg><p>Aucun produit dans le catalogue</p><button class="btn-primary" (click)="openProductForm()">Créer le premier produit</button></div>

      <div class="catalog-products-grid" *ngIf="!loadingProducts && products.length > 0">
        <div class="catalog-product-card" *ngFor="let product of products">
          <div class="catalog-badge-container"><span *ngIf="product.stockActuel <= 5 && product.stockActuel > 0" class="catalog-badge sale">-20%</span><span *ngIf="product.stockActuel === 0" class="catalog-badge out">Épuisé</span></div>
          <div class="catalog-product-image" [style.background-image]="product.imageUrl ? 'url(' + product.imageUrl + ')' : 'none'" [class.no-image]="!product.imageUrl"></div>
          <div class="catalog-product-info"><div class="catalog-price-row"><span class="catalog-price">{{ product.prix | number:'1.2-2' }} TND</span><span class="catalog-old-price" *ngIf="product.stockActuel <= 5 && product.stockActuel > 0">{{ (product.prix * 1.2) | number:'1.2-2' }} TND</span></div><h3 class="catalog-product-name">{{ product.nom }}</h3><div class="catalog-rating"><span class="catalog-stars">{{ getProductStars(product.id) }}</span><span class="catalog-avg" *ngIf="getProductReviewCount(product.id) > 0">{{ getProductAvgRating(product.id) }}</span><span class="catalog-review-count">({{ getProductReviewCount(product.id) }} avis)</span></div><p class="catalog-product-description">{{ product.description || 'Aucune description' }}</p><div class="catalog-stock" [class.low]="product.stockActuel < 10"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>{{ product.stockActuel }} unités</div>
            <div class="catalog-actions"><button class="catalog-btn-edit" (click)="editProduct(product.id)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>Modifier</button><button class="catalog-btn-delete" (click)="deleteProduct(product.id)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>Supprimer</button></div>
            <!-- Reviews toggle -->
            <button class="admin-reviews-toggle" (click)="toggleAdminReviews(product.id || 0)">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              {{ isAdminReviewsExpanded(product.id || 0) ? 'Masquer les avis' : 'Voir les avis (' + getProductReviewCount(product.id || 0) + ')' }}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                   [style.transform]="isAdminReviewsExpanded(product.id || 0) ? 'rotate(180deg)' : 'rotate(0)'"
                   style="transition:transform 0.2s;margin-left:auto"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <!-- Reviews list -->
            <div class="admin-reviews-panel" *ngIf="isAdminReviewsExpanded(product.id || 0)">
              <div *ngIf="getProductReviewCount(product.id || 0) === 0" class="admin-reviews-empty">Aucun avis pour ce produit.</div>
              <div class="admin-review-item" *ngFor="let r of getAdminProductReviews(product.id || 0)">
                <div class="admin-review-header">
                  <div class="admin-review-avatar">{{ getAdminInitials(r.userName) }}</div>
                  <div class="admin-review-meta">
                    <span class="admin-review-author">{{ r.userName }}</span>
                    <span class="admin-review-stars">{{ adminStarsFromRating(r.rating) }}</span>
                  </div>
                  <span class="admin-review-date">{{ r.reviewDate | date:'dd/MM/yy' }}</span>
                </div>
                <p class="admin-review-comment" *ngIf="r.comment">{{ r.comment }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-overlay" *ngIf="productModalVisible" (click)="closeProductForm()"><div class="modal-card" (click)="$event.stopPropagation()"><div class="modal-header"><h3>{{ editingProductId ? 'Modifier le produit' : 'Nouveau produit' }}</h3><button class="modal-close" (click)="closeProductForm()">×</button></div><div class="modal-body"><div class="form-group"><label>Code produit *</label><input [(ngModel)]="productForm.code" placeholder="PRD-2026-000123" /></div><div class="form-group"><label>Nom *</label><input [(ngModel)]="productForm.nom" placeholder="Nom du produit" /></div><div class="form-group"><label>Description</label><textarea [(ngModel)]="productForm.description" rows="3" placeholder="Description du produit..."></textarea></div><div class="form-group"><label>Prix (TND) *</label><input type="number" step="0.01" [(ngModel)]="productForm.prix" placeholder="0.00" /></div><div class="form-group"><label>Stock initial *</label><input type="number" min="0" [(ngModel)]="productForm.stockActuel" placeholder="0" /></div><div class="form-group"><label>Image produit</label><div class="file-drop" (click)="productFileInput.click()"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span>{{ selectedProductFile ? selectedProductFile.name : 'Cliquez pour ajouter une image' }}</span></div><input #productFileInput type="file" accept="image/*" style="display:none" (change)="onProductFileSelected($event)"/></div><div *ngIf="productMessage" class="form-msg">{{ productMessage }}</div></div><div class="modal-footer"><button class="btn-secondary" (click)="closeProductForm()">Annuler</button><button class="btn-primary" (click)="saveProduct()">{{ editingProductId ? 'Mettre à jour' : 'Créer le produit' }}</button></div></div></div>
    </main>

    <!-- ═══════════ CALENDAR TAB ════════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'calendar'">
      <div class="page-head"><h2>Calendrier & Événements</h2><button class="btn-primary" (click)="openEventModal()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>Nouvel événement</button></div>
      <div class="cal-outer">

        <!-- Left: month nav + events -->
        <div class="cal-left">
          <div class="cal-month-nav">
            <button class="cal-nav-btn" (click)="previousMonth()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <span class="cal-month-label">{{ currentMonthYear }}</span>
            <button class="cal-nav-btn" (click)="nextMonth()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>

          <!-- Events for selected day -->
          <div class="cal-events-panel" *ngIf="selectedDate">
            <h4 class="cal-events-title">Événements du {{ formatSelectedDate(selectedDate) }}</h4>
            <div class="cal-events-list">
              <div class="cal-event-row" *ngFor="let event of getEventsForDate(selectedDate)">
                <div class="cal-event-time">{{ event.time }}</div>
                <div class="cal-event-info">
                  <div class="cal-event-name">{{ event.title }}</div>
                  <div class="cal-event-desc" *ngIf="event.description">{{ event.description }}</div>
                </div>
                <button class="cal-event-del" (click)="deleteEvent(event.id)">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
              <div *ngIf="getEventsForDate(selectedDate).length === 0" class="cal-no-events">
                Aucun événement ce jour
              </div>
            </div>
          </div>
          <div class="cal-events-panel cal-events-empty" *ngIf="!selectedDate">
            <p>Sélectionnez un jour pour voir les événements</p>
          </div>
        </div>

        <!-- Right: calendar grid -->
        <div class="cal-right">
          <div class="cal-grid-wrap">
            <div class="cal-day-header" *ngFor="let day of weekDays">{{ day }}</div>
            <div *ngFor="let day of calendarDays" class="cal-day"
                 [class.other-month]="!day.currentMonth"
                 [class.today]="day.isToday"
                 [class.selected]="day.date === selectedDate"
                 [class.has-events]="day.events.length > 0"
                 (click)="selectDate(day.date)">
              <span class="cal-day-number">{{ day.day }}</span>
              <div class="cal-day-events" *ngIf="day.events.length > 0">
                <span class="event-dot" *ngFor="let event of day.events.slice(0, 3)"></span>
              </div>
            </div>
          </div>
        </div>

      </div>
      <div class="modal-overlay" *ngIf="eventModalVisible" (click)="cancelEvent()"><div class="modal-card" (click)="$event.stopPropagation()"><div class="modal-header"><h3>Nouvel événement</h3><button class="modal-close" (click)="cancelEvent()">×</button></div><div class="modal-body" *ngIf="newEvent"><div class="form-group"><label>Date *</label><input type="date" [(ngModel)]="newEvent.date" /></div><div class="form-group"><label>Heure</label><input type="time" [(ngModel)]="newEvent.time" /></div><div class="form-group"><label>Titre *</label><input [(ngModel)]="newEvent.title" placeholder="Réunion, rendez-vous..." /></div><div class="form-group"><label>Description</label><textarea [(ngModel)]="newEvent.description" rows="3" placeholder="Détails de l'événement..."></textarea></div></div><div class="modal-footer"><button class="btn-secondary" (click)="cancelEvent()">Annuler</button><button class="btn-primary" (click)="saveEvent()">Enregistrer</button></div></div></div>
    </main>

    <!-- ═══════════ RÉCLAMATIONS TAB ════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'reclamations'">
      <div class="page-head">
        <div>
          <h2>Réclamations</h2>
          <p>{{ pendingReclamations.length }} en attente · {{ resolvedReclamations.length }} résolues</p>
        </div>
      </div>

      <!-- ── Active reclamations ──────────────────────────────────── -->
      <div class="rec-section-head">
        <div class="rec-section-title">
          <span class="rec-dot pending-dot"></span>
          En attente de traitement
          <span class="rec-section-count">{{ pendingReclamations.length }}</span>
        </div>
      </div>

      <div *ngIf="pendingReclamations.length === 0" class="rec-empty">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><polyline points="20 6 9 17 4 12"/></svg>
        <p>Aucune réclamation en attente</p>
      </div>

      <div class="reclamations-list" *ngIf="pendingReclamations.length > 0">
        <div *ngFor="let r of pendingReclamations" class="reclamation-card">
          <div class="reclamation-header">
            <div class="reclamation-user">
              <div class="reclamation-avatar">{{ getUserInitials(r.userName) }}</div>
              <div>
                <div class="reclamation-name">{{ r.userName }}</div>
                <div class="reclamation-role">{{ getRoleDisplayName(r.userRole) }}</div>
              </div>
            </div>
            <span class="reclamation-status pending">En attente</span>
          </div>
          <div class="reclamation-body">
            <h4>{{ r.subject }}</h4>
            <p>{{ r.message }}</p>
            <div class="reclamation-date">{{ r.date | date:'dd/MM/yyyy HH:mm' }}</div>
          </div>
          <div class="reclamation-actions">
            <button class="btn-secondary" (click)="resolveReclamation(r.id)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
              Marquer comme résolue
            </button>
          </div>
        </div>
      </div>

      <!-- ── History (resolved) ──────────────────────────────────── -->
      <div class="rec-section-head rec-history-head" style="margin-top:1.75rem" (click)="recHistoryExpanded = !recHistoryExpanded">
        <div class="rec-section-title">
          <span class="rec-dot resolved-dot"></span>
          Historique — Résolues
          <span class="rec-section-count">{{ resolvedReclamations.length }}</span>
        </div>
        <button class="rec-collapse-btn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
               [style.transform]="recHistoryExpanded ? 'rotate(180deg)' : 'rotate(0)'"
               style="transition:transform 0.2s">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
          {{ recHistoryExpanded ? 'Réduire' : 'Afficher' }}
        </button>
      </div>

      <div *ngIf="recHistoryExpanded && resolvedReclamations.length > 0" class="reclamations-list rec-history-list">
        <div *ngFor="let r of resolvedReclamations" class="reclamation-card rec-resolved-card">
          <div class="reclamation-header">
            <div class="reclamation-user">
              <div class="reclamation-avatar resolved-avatar">{{ getUserInitials(r.userName) }}</div>
              <div>
                <div class="reclamation-name">{{ r.userName }}</div>
                <div class="reclamation-role">{{ getRoleDisplayName(r.userRole) }}</div>
              </div>
            </div>
            <span class="reclamation-status resolved">Résolue</span>
          </div>
          <div class="reclamation-body">
            <h4>{{ r.subject }}</h4>
            <p>{{ r.message }}</p>
            <div class="reclamation-date">{{ r.date | date:'dd/MM/yyyy HH:mm' }}</div>
          </div>
        </div>
      </div>
      <div *ngIf="recHistoryExpanded && resolvedReclamations.length === 0" class="rec-empty">
        <p>Aucune réclamation résolue</p>
      </div>
    </main>

    <!-- ═══════════ RAPPORTS TAB ══════════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'reports'">
      <div class="page-head">
        <div><h2>Rapports</h2><p>Vue d'ensemble de la plateforme</p></div>
        <button class="btn-primary" (click)="printReport()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Imprimer
        </button>
      </div>

      <!-- Summary KPIs -->
      <div class="report-kpis">
        <div class="report-kpi-card">
          <div class="rk-icon" style="background:#EFF6FF;color:#1E3A8A">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
          </div>
          <div class="rk-body">
            <span class="rk-val">{{ users.length }}</span>
            <span class="rk-label">Utilisateurs</span>
            <span class="rk-sub">{{ getActiveCount() }} actifs</span>
          </div>
        </div>
        <div class="report-kpi-card">
          <div class="rk-icon" style="background:#D1FAE5;color:#059669">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 8h2M16 16h2"/></svg>
          </div>
          <div class="rk-body">
            <span class="rk-val">{{ totalRevenue | number:'1.2-2' }} TND</span>
            <span class="rk-label">Revenu total</span>
            <span class="rk-sub">{{ totalPurchases }} achats</span>
          </div>
        </div>
        <div class="report-kpi-card">
          <div class="rk-icon" style="background:#DBEAFE;color:#3B82F6">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
          </div>
          <div class="rk-body">
            <span class="rk-val">{{ totalReturns }}</span>
            <span class="rk-label">Retours produits</span>
            <span class="rk-sub">{{ returnsApprouve }} approuvés · {{ returnsRejete }} rejetés</span>
          </div>
        </div>
        <div class="report-kpi-card">
          <div class="rk-icon" style="background:#FEF3C7;color:#D97706">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div class="rk-body">
            <span class="rk-val">{{ reclamations.length }}</span>
            <span class="rk-label">Réclamations</span>
            <span class="rk-sub">{{ reclamationsCount }} en attente</span>
          </div>
        </div>
        <div class="report-kpi-card">
          <div class="rk-icon" style="background:#F3E8FF;color:#7C3AED">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
          </div>
          <div class="rk-body">
            <span class="rk-val">{{ products.length }}</span>
            <span class="rk-label">Produits</span>
            <span class="rk-sub">dans le catalogue</span>
          </div>
        </div>
        <div class="report-kpi-card">
          <div class="rk-icon" style="background:#FEE2E2;color:#DC2626">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          </div>
          <div class="rk-body">
            <span class="rk-val">{{ returnsRejete }}</span>
            <span class="rk-label">Retours rejetés</span>
            <span class="rk-sub">{{ getApprovalRate() }}% taux d'approbation</span>
          </div>
        </div>
      </div>

      <!-- Two column: returns breakdown + users breakdown -->
      <div class="report-grid">

        <!-- Returns by status -->
        <div class="card">
          <h3 class="card-title">Retours par statut</h3>
          <p class="card-sub">Répartition de tous les retours</p>
          <div class="report-bars">
            <div class="report-bar-row" *ngFor="let s of returnStatusReport">
              <span class="report-bar-label">{{ s.label }}</span>
              <div class="report-bar-track">
                <div class="report-bar-fill" [style.width]="s.pct + '%'" [style.background]="s.color"></div>
              </div>
              <span class="report-bar-count">{{ s.count }}</span>
              <span class="report-bar-pct">{{ s.pct }}%</span>
            </div>
            <div *ngIf="totalReturns === 0" class="report-empty">Aucun retour enregistré</div>
          </div>
        </div>

        <!-- Users by role -->
        <div class="card">
          <h3 class="card-title">Utilisateurs par rôle</h3>
          <p class="card-sub">Répartition des {{ users.length }} utilisateurs</p>
          <div class="report-bars">
            <div class="report-bar-row">
              <span class="report-bar-label">Admin</span>
              <div class="report-bar-track">
                <div class="report-bar-fill" [style.width]="getAdminPct() + '%'" style="background:#1E3A8A"></div>
              </div>
              <span class="report-bar-count">{{ countByRole('ADMIN') }}</span>
              <span class="report-bar-pct">{{ getAdminPct() }}%</span>
            </div>
            <div class="report-bar-row">
              <span class="report-bar-label">Qualité</span>
              <div class="report-bar-track">
                <div class="report-bar-fill" [style.width]="getQualitePct() + '%'" style="background:#3B82F6"></div>
              </div>
              <span class="report-bar-count">{{ countByRole('EMPLOYE_QUALITE') }}</span>
              <span class="report-bar-pct">{{ getQualitePct() }}%</span>
            </div>
            <div class="report-bar-row">
              <span class="report-bar-label">Client</span>
              <div class="report-bar-track">
                <div class="report-bar-fill" [style.width]="getClientPct() + '%'" style="background:#0891B2"></div>
              </div>
              <span class="report-bar-count">{{ countByRole('CLIENT') }}</span>
              <span class="report-bar-pct">{{ getClientPct() }}%</span>
            </div>
          </div>
        </div>

        <!-- Reclamations breakdown -->
        <div class="card">
          <h3 class="card-title">Réclamations par statut</h3>
          <p class="card-sub">{{ reclamations.length }} réclamation(s) au total</p>
          <div class="report-bars">
            <div class="report-bar-row">
              <span class="report-bar-label">Ouvertes</span>
              <div class="report-bar-track">
                <div class="report-bar-fill" [style.width]="getRecPct('OUVERTE') + '%'" style="background:#F59E0B"></div>
              </div>
              <span class="report-bar-count">{{ countByReclamationStatus('OUVERTE') }}</span>
              <span class="report-bar-pct">{{ getRecPct('OUVERTE') }}%</span>
            </div>
            <div class="report-bar-row">
              <span class="report-bar-label">En cours</span>
              <div class="report-bar-track">
                <div class="report-bar-fill" [style.width]="getRecPct('EN_COURS') + '%'" style="background:#3B82F6"></div>
              </div>
              <span class="report-bar-count">{{ countByReclamationStatus('EN_COURS') }}</span>
              <span class="report-bar-pct">{{ getRecPct('EN_COURS') }}%</span>
            </div>
            <div class="report-bar-row">
              <span class="report-bar-label">Résolues</span>
              <div class="report-bar-track">
                <div class="report-bar-fill" [style.width]="getRecPct('RESOLUE') + '%'" style="background:#059669"></div>
              </div>
              <span class="report-bar-count">{{ countByReclamationStatus('RESOLUE') }}</span>
              <span class="report-bar-pct">{{ getRecPct('RESOLUE') }}%</span>
            </div>
          </div>
        </div>

        <!-- Revenue summary -->
        <div class="card">
          <h3 class="card-title">Résumé financier</h3>
          <p class="card-sub">Basé sur {{ totalPurchases }} transactions</p>
          <div class="report-finance">
            <div class="rf-row">
              <span class="rf-label">Revenu total</span>
              <span class="rf-val green">{{ totalRevenue | number:'1.2-2' }} TND</span>
            </div>
            <div class="rf-row">
              <span class="rf-label">Panier moyen</span>
              <span class="rf-val">{{ (totalPurchases > 0 ? totalRevenue / totalPurchases : 0) | number:'1.2-2' }} TND</span>
            </div>
            <div class="rf-row">
              <span class="rf-label">Produits vendus</span>
              <span class="rf-val">{{ totalPurchases }}</span>
            </div>
            <div class="rf-row">
              <span class="rf-label">Taux de retour</span>
              <span class="rf-val" [class.red]="totalPurchases > 0 && (totalReturns / totalPurchases) > 0.1">
                {{ totalPurchases > 0 ? ((totalReturns / totalPurchases) * 100 | number:'1.1-1') : 0 }}%
              </span>
            </div>
          </div>
        </div>

      </div>
    </main>

  </div>
</div>

<!-- ══════════════════════════════════════════════════════════════════
     MODAL : Détail des achats
═══════════════════════════════════════════════════════════════════ -->
<div class="purchases-overlay" *ngIf="purchasesModalVisible" (click)="closePurchasesModal()">
  <div class="purchases-modal" (click)="$event.stopPropagation()">

    <!-- Header -->
    <div class="purchases-modal-head">
      <div>
        <h2>Détail des achats</h2>
        <p>{{ allPurchases.length }} transaction(s) · {{ totalRevenue | number:'1.2-2' }} TND total</p>
      </div>
      <button class="purchases-close" (click)="closePurchasesModal()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <!-- Search -->
    <div class="purchases-toolbar">
      <div class="purchases-search">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" placeholder="Rechercher par client, produit…" [(ngModel)]="purchaseSearch" />
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <select [(ngModel)]="purchaseSortField" (ngModelChange)="onPurchaseSortFieldChange($event)">
          <option value="none">Trier: Aucun</option>
          <option value="date">Date</option>
          <option value="price">Prix</option>
        </select>
        <button class="btn-ghost" (click)="togglePurchaseSortDir()">{{ purchaseSortDir === 'desc' ? '↓' : '↑' }}</button>
        <div class="purchases-total-badge">
          Total : <strong>{{ filteredPurchases.length }}</strong> achats
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div *ngIf="loadingPurchases" class="purchases-loading">
      <div class="spinner"></div><p>Chargement…</p>
    </div>

    <!-- Table -->
    <div class="purchases-table-wrap" *ngIf="!loadingPurchases">
      <div *ngIf="filteredPurchases.length === 0" class="purchases-empty">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        <p>Aucun achat trouvé</p>
      </div>
      <table class="purchases-table" *ngIf="filteredPurchases.length > 0">
        <thead>
          <tr>
            <th>#</th>
            <th>Client</th>
            <th>Produit</th>
            <th>Code</th>
            <th>Prix payé</th>
            <th>N° série</th>
            <th>Date</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of filteredPurchases; let i = index">
            <td class="p-id">{{ p.id }}</td>
            <td>
              <div class="p-user">
                <div class="p-avatar">{{ getUserInitials(p.userName) }}</div>
                <div>
                  <div class="p-name">{{ p.userName }}</div>
                  <div class="p-uid">ID: {{ p.userId }}</div>
                </div>
              </div>
            </td>
            <td class="p-product">{{ p.productName }}</td>
            <td><span class="p-code">{{ p.productCode }}</span></td>
            <td class="p-price">{{ p.pricePaid | number:'1.2-2' }} TND</td>
            <td class="p-serial">{{ p.serialNumber || '—' }}</td>
            <td class="p-date">{{ p.purchaseDate | date:'dd/MM/yyyy HH:mm' }}</td>
            <td><span class="p-status" [class.active]="p.status === 'ACTIVE'">{{ p.status }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</div>
  `,
  styles: [`
    

    * { margin: 0; padding: 0; box-sizing: border-box; }
    :host {
      display: block;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background:
        radial-gradient(circle at top left, rgba(30, 58, 138, 0.06), transparent 28%),
        linear-gradient(180deg, #F8FAFC 0%, #F3F6FB 100%);
      min-height: 100vh;
      color: #111827;
    }

    .shell {
      display: flex;
      min-height: 100vh;
      background:
        radial-gradient(circle at top left, rgba(30, 58, 138, 0.06), transparent 28%),
        linear-gradient(180deg, #F8FAFC 0%, #F3F6FB 100%);
    }

    /* Sidebar - light with navy accents */
    .sidebar {
      width: 240px;
      min-width: 240px;
      background: #FFFFFF;
      border-right: 1px solid #E5E7EB;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      transition: width 0.2s, min-width 0.2s;
      z-index: 100;
      box-shadow: 8px 0 30px rgba(15, 23, 42, 0.04);
    }
    .sidebar.collapsed { width: 60px; min-width: 60px; }

    .sb-logo {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 1.1rem 1rem;
      border-bottom: 1px solid #E5E7EB;
      position: relative;
    }
    .sb-logo-icon {
      width: 34px;
      height: 34px;
      background: #EFF6FF;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .sb-logo-text {
      font-size: 15px;
      font-weight: 700;
      color: #1E3A8A;
      letter-spacing: -0.3px;
      white-space: nowrap;
    }
    .sb-collapse-btn {
      margin-left: auto;
      background: #F3F4F6;
      border: none;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #6B7280;
      transition: 0.15s;
    }
    .sb-collapse-btn:hover { background: #E5E7EB; color: #1E3A8A; }

    .sb-search {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0.75rem 0.75rem 0.25rem;
      background: #F3F4F6;
      border-radius: 10px;
      padding: 0.5rem 0.75rem;
      color: #6B7280;
    }
    .sb-search input {
      background: none;
      border: none;
      outline: none;
      font-size: 12.5px;
      font-family: inherit;
      color: #111827;
      width: 100%;
    }
    .sb-search input::placeholder { color: #9CA3AF; }

    .sb-nav { flex: 1; padding: 0.5rem 0.6rem; overflow-y: auto; }
    .sb-section-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.8px;
      color: #9CA3AF;
      padding: 0.75rem 0.6rem 0.25rem;
    }
    .sb-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 0.55rem 0.75rem;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 500;
      color: #4B5563;
      background: none;
      border: none;
      cursor: pointer;
      text-align: left;
      transition: 0.15s;
      position: relative;
      white-space: nowrap;
      overflow: hidden;
    }
    .sb-item svg { stroke: #6B7280; }
    .sb-item:hover { background: #F3F4F6; color: #1E3A8A; }
    .sb-item:hover svg { stroke: #1E3A8A; }
    .sb-item.active {
      background: #EFF6FF;
      color: #1E3A8A;
      font-weight: 600;
    }
    .sb-item.active svg { stroke: #1E3A8A; }
    .sb-item.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 20%;
      height: 60%;
      width: 3px;
      background: #1E3A8A;
      border-radius: 0 3px 3px 0;
    }
    .sb-badge {
      margin-left: auto;
      background: #1E3A8A;
      color: white;
      font-size: 10px;
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 20px;
    }

    .sb-user {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0.9rem 0.9rem;
      border-top: 1px solid #E5E7EB;
    }
    .sb-user-av {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1E3A8A, #3B82F6);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .sb-user-info { display: flex; flex-direction: column; gap: 1px; }
    .sb-user-name { font-size: 13px; font-weight: 600; color: #111827; }
    .sb-user-role { font-size: 11px; color: #6B7280; }

    .sb-logout-btn {
      margin-left: auto;
      background: #FEE2E2;
      border: none;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #EF4444;
      transition: all 0.2s;
    }
    .sb-logout-btn:hover {
      background: #EF4444;
      color: white;
      transform: scale(1.05);
    }

    /* Main wrap */
    .main-wrap { flex: 1; display: flex; flex-direction: column; min-width: 0; background: #F9FAFB; }
    .main-wrap { background: transparent; }

    /* Topbar */
    .topbar {
      background: rgba(255, 255, 255, 0.88);
      border-bottom: 1px solid rgba(229, 231, 235, 0.9);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      padding: 0.85rem 1.75rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 50;
      box-shadow: 0 8px 30px rgba(15, 23, 42, 0.04);
    }
    .breadcrumb { display: flex; align-items: center; gap: 6px; font-size: 13px; }
    .bc-root { color: #6B7280; }
    .bc-current { color: #111827; font-weight: 600; }
    .topbar-right { display: flex; align-items: center; gap: 6px; }
    .tb-btn {
      width: 36px;
      height: 36px;
      background: #F3F4F6;
      border: none;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #4B5563;
      transition: 0.15s;
      position: relative;
    }
    .tb-btn:hover { background: #E5E7EB; color: #1E3A8A; }
    .notif-dot {
      position: absolute;
      top: 7px;
      right: 7px;
      width: 7px;
      height: 7px;
      background: #EF4444;
      border-radius: 50%;
      border: 1.5px solid white;
    }
    .notif-count {
      position: absolute;
      top: 4px;
      right: 4px;
      background: #EF4444;
      color: white;
      font-size: 9px;
      font-weight: 700;
      min-width: 16px;
      height: 16px;
      border-radius: 99px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 3px;
      border: 1.5px solid white;
    }
    .tb-avatar {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #1E3A8A, #3B82F6);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      margin-left: 4px;
      cursor: pointer;
    }

    /* Content */
    .content {
      padding: 1.75rem;
      flex: 1;
      min-width: 0;
      overflow-x: hidden;
    }

    /* Page head */
    .page-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      gap: 1rem;
      padding: 0.25rem 0;
    }
    .page-head h2 {
      font-size: 24px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: -0.04em;
      margin: 0 0 6px;
    }
    .page-head p {
      font-size: 13px;
      color: #64748B;
      margin: 0;
    }

    /* Card base */
    .card {
      background: white;
      border-radius: 18px;
      border: 1px solid #E5E7EB;
      padding: 1.5rem;
      box-shadow: 0 18px 50px -28px rgba(15, 23, 42, 0.28);
      transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
    }
    .card:hover {
      border-color: rgba(30, 58, 138, 0.18);
      box-shadow: 0 24px 60px -34px rgba(15, 23, 42, 0.32);
      transform: translateY(-1px);
    }
    .card-title { font-size: 16px; font-weight: 800; color: #0F172A; margin: 0 0 4px; letter-spacing: -0.02em; }
    .card-sub { font-size: 12.5px; color: #64748B; margin: 0; }

    /* Dashboard grid */
    .grid-welcome { display: grid; grid-template-columns: 1fr 200px 200px; gap: 16px; margin-bottom: 16px; }
    .card-welcome {
      background: linear-gradient(135deg, #172554 0%, #1E3A8A 55%, #2563EB 100%);
      border: none;
      display: flex;
      justify-content: space-between;
      align-items: center;
      overflow: hidden;
      position: relative;
    }
    .card-welcome::before { content: ''; position: absolute; top: -40px; right: 120px; width: 140px; height: 140px; background: rgba(255,255,255,0.05); border-radius: 50%; }
    .welcome-text { z-index: 1; }
    .welcome-sub { font-size: 13px; color: rgba(255,255,255,0.7); margin: 0 0 4px; }
    .welcome-name { font-size: 20px; font-weight: 700; color: white; margin: 0 0 8px; }
    .welcome-desc { font-size: 12.5px; color: rgba(255,255,255,0.65); margin: 0 0 1rem; max-width: 260px; }
    .welcome-stats { display: flex; gap: 1.5rem; }
    .ws-item { display: flex; flex-direction: column; gap: 2px; }
    .ws-label { font-size: 11px; color: rgba(255,255,255,0.6); }
    .ws-val { font-size: 18px; font-weight: 700; color: white; }
    .welcome-art { z-index: 1; flex-shrink: 0; }

    .card-kpi { padding: 1.25rem; display: flex; flex-direction: column; gap: 8px; }
    .kpi-head { display: flex; justify-content: space-between; align-items: center; }
    .kpi-label { font-size: 12.5px; color: #6B7280; font-weight: 500; }
    .kpi-icon { width: 32px; height: 32px; border-radius: 9px; display: flex; align-items: center; justify-content: center; }
    .kpi-icon.teal { background: #E0F2FE; color: #1E3A8A; }
    .kpi-icon.pink { background: #FCE7F3; color: #1E3A8A; }
    .kpi-value { font-size: 28px; font-weight: 700; color: #111827; line-height: 1; }
    .kpi-trend { font-size: 12px; font-weight: 600; }
    .kpi-trend.up { color: #16A34A; }
    .kpi-trend.down { color: #DC2626; }
    .kpi-spark svg { display: block; }
    .kpi-bars { display: flex; gap: 3px; align-items: flex-end; height: 32px; }
    .bar-mini { width: 8px; background: #BFDBFE; border-radius: 3px 3px 0 0; }

    /* Clickable KPI card */
    .kpi-clickable { cursor: pointer; transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s !important; }
    .kpi-clickable:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(5,150,105,0.15) !important; border-color: #6EE7B7 !important; }
    .kpi-click-hint { display: inline-flex; align-items: center; gap: 3px; margin-left: 6px; font-size: 11px; font-weight: 600; color: #059669; opacity: 0.7; transition: opacity 0.15s; }
    .kpi-clickable:hover .kpi-click-hint { opacity: 1; }

    .grid-bottom { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
    .card-perf { display: flex; flex-direction: column; align-items: center; }
    .perf-center { margin: 1rem 0; }
    .perf-metrics { width: 100%; display: flex; flex-direction: column; gap: 10px; }
    .pm-row { display: flex; align-items: center; gap: 10px; }
    .pm-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .pm-dot.purple { background: #1E3A8A; }
    .pm-dot.pink { background: #0891B2; }
    .pm-dot.teal { background: #3B82F6; }
    .pm-label { font-size: 12.5px; color: #4B5563; flex: 1; }
    .pm-val { font-size: 14px; font-weight: 700; color: #111827; }

    .card-customers { display: flex; flex-direction: column; }
    .cust-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
    .trend-badge { font-size: 11.5px; font-weight: 700; padding: 3px 8px; border-radius: 6px; }
    .trend-badge.up { background: #DCFCE7; color: #16A34A; }
    .cust-chart { margin-bottom: 8px; }
    .cust-range { font-size: 11px; color: #6B7280; margin-bottom: 1rem; }
    .cust-stats { display: flex; align-items: center; gap: 1rem; }
    .cs-item { display: flex; flex-direction: column; gap: 2px; }
    .cs-val { font-size: 18px; font-weight: 700; color: #111827; }
    .cs-label { font-size: 11.5px; color: #6B7280; }
    .cs-divider { width: 1px; height: 30px; background: #E5E7EB; }

    .card-sales { display: flex; flex-direction: column; align-items: center; }
    .sales-donut { margin: 1rem 0 0.5rem; }
    .sales-legend { width: 100%; display: flex; flex-direction: column; gap: 8px; margin-top: 0.5rem; }
    .sl-row { display: flex; align-items: center; gap: 9px; font-size: 12.5px; color: #4B5563; }
    .sl-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .sl-pct { margin-left: auto; font-weight: 700; color: #111827; font-size: 13px; }

    /* Analytics */
    .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 16px; }
    .stat-card {
      background: white;
      border-radius: 18px;
      border: 1px solid #E5E7EB;
      padding: 1.25rem;
      display: flex;
      gap: 1rem;
      align-items: center;
      box-shadow: 0 14px 40px -30px rgba(15, 23, 42, 0.3);
    }
    .sc-icon { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: #EFF6FF !important; box-shadow: inset 0 1px 0 rgba(255,255,255,0.7); }
    .sc-body { display: flex; flex-direction: column; gap: 3px; }
    .sc-label { font-size: 12px; color: #6B7280; }
    .sc-val { font-size: 20px; font-weight: 700; color: #111827; }
    .sc-trend { font-size: 11.5px; font-weight: 600; }
    .sc-trend.up { color: #16A34A; }
    .sc-trend.down { color: #DC2626; }
    .analytics-charts { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
    .chart-select { background: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 8px; padding: 0.3rem 0.7rem; font-size: 12px; font-family: inherit; color: #111827; cursor: pointer; }
    .donut-wrap { display: flex; justify-content: center; margin: 1rem 0; }
    .donut-legend { display: flex; flex-direction: column; gap: 6px; margin-bottom: 1rem; }
    .dl-row { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: #4B5563; }
    .dl-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
    .dl-count { margin-left: auto; font-weight: 700; color: #111827; font-size: 13px; }

    /* Analytics breakdown bars */
    .analytics-breakdown { display: flex; flex-direction: column; gap: 14px; padding-top: 0.5rem; }
    .breakdown-row { display: flex; align-items: center; gap: 12px; }
    .breakdown-label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #374151; width: 160px; flex-shrink: 0; }
    .bd-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .breakdown-bar-wrap { flex: 1; background: #F3F4F6; border-radius: 99px; height: 10px; overflow: hidden; }
    .breakdown-bar { height: 100%; border-radius: 99px; transition: width 0.6s ease; min-width: 2px; }
    .breakdown-count { font-size: 13px; font-weight: 700; color: #111827; width: 30px; text-align: right; flex-shrink: 0; }
    .no-data-msg { text-align: center; color: #9CA3AF; font-size: 13px; padding: 1rem 0; }

    /* Reclamations summary in analytics */
    .rec-summary { border-top: 1px solid #F3F4F6; padding-top: 1rem; margin-top: 0.5rem; }
    .rec-sum-title { font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 8px; }
    .rec-sum-row { display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; color: #6B7280; padding: 4px 0; }
    .rec-badge { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 99px; }
    .rec-badge.pending { background: #FEF3C7; color: #D97706; }
    .rec-badge.resolved { background: #D1FAE5; color: #059669; }

    /* Table controls */
    .table-controls { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .search-box {
      display: flex;
      align-items: center;
      gap: 10px;
      background: white;
      border: 1.5px solid #E5E7EB;
      border-radius: 14px;
      padding: 0.75rem 1rem;
      flex: 1;
      min-width: 250px;
      max-width: 420px;
      box-shadow: 0 12px 30px -24px rgba(15, 23, 42, 0.28);
    }
    .search-box svg { color: #9CA3AF; }
    .search-box input { border: none; outline: none; font-size: 13.5px; font-family: inherit; color: #111827; width: 100%; background: transparent; }
    .filter-group select {
      padding: 0.75rem 1rem;
      border: 1.5px solid #E5E7EB;
      border-radius: 14px;
      font-size: 13.5px;
      font-family: inherit;
      color: #111827;
      background: white;
      cursor: pointer;
      box-shadow: 0 12px 30px -24px rgba(15, 23, 42, 0.28);
    }
    .filter-group select:focus { outline: none; border-color: #1E3A8A; box-shadow: 0 0 0 3px rgba(30,58,138,0.1); }

    /* Users table */
    .table-container {
      background: white;
      border-radius: 18px;
      border: 1px solid #E5E7EB;
      overflow: hidden;
      box-shadow: 0 18px 50px -30px rgba(15, 23, 42, 0.35);
    }
    .users-table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .users-table thead {
      background: linear-gradient(180deg, #F8FAFC 0%, #F3F6FB 100%);
      border-bottom: 1px solid #E5E7EB;
      position: sticky;
      top: 0;
      z-index: 1;
    }
    .users-table th {
      padding: 1rem 1.25rem;
      text-align: left;
      font-size: 11.5px;
      font-weight: 800;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      white-space: nowrap;
    }
    .users-table tbody tr {
      border-bottom: 1px solid #F3F4F6;
      transition: background 0.15s, transform 0.15s, box-shadow 0.15s;
    }
    .users-table tbody tr:nth-child(even) { background: #FCFDFF; }
    .users-table tbody tr:hover {
      background: #F8FAFF;
      box-shadow: inset 3px 0 0 #1E3A8A;
    }
    .users-table td {
      padding: 1rem 1.25rem;
      font-size: 13.5px;
      color: #374151;
      vertical-align: middle;
    }
    .user-cell { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .table-avatar {
      width: 42px;
      height: 42px;
      background: #F3F4F6;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 800;
      color: #4B5563;
      flex-shrink: 0;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.7);
    }
    .table-avatar.active { background: linear-gradient(135deg, #1E3A8A, #3B82F6); color: white; }
    .user-name {
      font-weight: 700;
      color: #0F172A;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .status-cell { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: #334155; }
    .status-dot { width: 9px; height: 9px; border-radius: 50%; background: #D1D5DB; box-shadow: 0 0 0 4px rgba(209, 213, 219, 0.18); }
    .status-dot.active { background: #22C55E; }
    .table-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .action-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 0.55rem 0.95rem;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 700;
      border: none;
      cursor: pointer;
      transition: 0.18s ease;
      white-space: nowrap;
      box-shadow: 0 10px 22px -18px rgba(15, 23, 42, 0.35);
    }
    .action-btn.edit { background: linear-gradient(135deg, #1E3A8A, #2563EB); color: white; }
    .action-btn.edit:hover { transform: translateY(-1px); box-shadow: 0 14px 26px -14px rgba(30,58,138,0.55); }
    .action-btn.deactivate { background: #FEF3C7; color: #D97706; }
    .action-btn.deactivate:hover { background: #FDE68A; color: #B45309; transform: translateY(-1px); }
    .action-btn.delete { background: #FEF2F2; color: #EF4444; }
    .action-btn.delete:hover { background: #FEE2E2; color: #DC2626; transform: translateY(-1px); }
    .role-badge {
      font-size: 11px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      letter-spacing: 0.02em;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .role-badge.admin { background: #EFF6FF; color: #1E3A8A; }
    .role-badge.employe_qualite { background: #E0F2FE; color: #0891B2; }
    .role-badge.client { background: #FCE7F3; color: #BE185D; }

    /* Products grid */
    .catalog-products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 2rem; margin-top: 1rem; }
    .catalog-product-card { background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); transition: transform 0.3s ease, box-shadow 0.3s ease; position: relative; border: 1px solid #E5E7EB; }
    .catalog-product-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
    .catalog-badge-container { position: absolute; top: 12px; left: 12px; z-index: 10; display: flex; gap: 6px; }
    .catalog-badge { display: inline-block; padding: 0.35rem 0.75rem; border-radius: 6px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    .catalog-badge.sale { background: #EF4444; color: white; }
    .catalog-badge.out { background: #9CA3AF; color: white; }
    .catalog-product-image {
      width: 100%; height: 280px; display: flex; align-items: center; justify-content: center;
      background: transparent; background-size: contain; background-repeat: no-repeat; background-position: center;
    }
    .catalog-product-image.no-image { background: transparent; }
    .catalog-product-info { padding: 1.5rem; }
    .catalog-price-row { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem; }
    .catalog-price { font-size: 1.5rem; font-weight: 700; color: #111827; }
    .catalog-old-price { font-size: 1.1rem; color: #9CA3AF; text-decoration: line-through; }
    .catalog-product-name { font-size: 1.1rem; font-weight: 600; color: #111827; margin: 0 0 0.5rem 0; }
    .catalog-rating { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem; }
    .catalog-stars { color: #FBBF24; font-size: 0.9rem; letter-spacing: 2px; }
    .catalog-avg { font-size: 0.85rem; font-weight: 700; color: #111827; }
    .catalog-review-count { font-size: 0.85rem; color: #6B7280; }

    /* Admin reviews panel */
    .admin-reviews-toggle {
      display: flex; align-items: center; gap: 6px; width: 100%; margin-top: 8px;
      padding: 0.5rem 0.75rem; background: #F9FAFB; border: 1px solid #E5E7EB;
      border-radius: 8px; font-size: 12px; font-weight: 500; color: #6B7280;
      cursor: pointer; transition: all 0.15s; text-align: left;
    }
    .admin-reviews-toggle:hover { background: #F3F4F6; color: #374151; }
    .admin-reviews-panel {
      margin-top: 8px; border-top: 1px solid #F3F4F6; padding-top: 8px;
      display: flex; flex-direction: column; gap: 8px; max-height: 240px; overflow-y: auto;
    }
    .admin-reviews-empty { font-size: 12px; color: #9CA3AF; text-align: center; padding: 0.5rem 0; }
    .admin-review-item { padding: 8px 10px; background: #F9FAFB; border-radius: 8px; border: 1px solid #F3F4F6; }
    .admin-review-header { display: flex; align-items: center; gap: 7px; margin-bottom: 4px; }
    .admin-review-avatar {
      width: 24px; height: 24px; border-radius: 50%; background: #1E3A8A; color: white;
      font-size: 9px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .admin-review-meta { display: flex; flex-direction: column; gap: 1px; flex: 1; }
    .admin-review-author { font-size: 12px; font-weight: 600; color: #111827; }
    .admin-review-stars { font-size: 10px; color: #FBBF24; }
    .admin-review-date { font-size: 10px; color: #9CA3AF; white-space: nowrap; }
    .admin-review-comment { font-size: 12px; color: #4B5563; line-height: 1.4; margin: 0; }
    .catalog-product-description { color: #6B7280; font-size: 0.9rem; line-height: 1.5; margin-bottom: 1rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .catalog-stock { display: inline-flex; align-items: center; gap: 5px; background: #F0FDF4; color: #16A34A; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; margin-bottom: 1rem; }
    .catalog-stock.low { background: #FEF2F2; color: #DC2626; }
    .catalog-actions { display: flex; gap: 8px; padding-top: 12px; border-top: 1px solid #F3F4F6; }
    .catalog-btn-edit, .catalog-btn-delete { flex: 1; padding: 0.75rem; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 6px; border: none; }
    .catalog-btn-edit { background: #1E3A8A; color: white; }
    .catalog-btn-edit:hover { background: #2563EB; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(30,58,138,0.3); }
    .catalog-btn-delete { background: #FEF2F2; color: #EF4444; border: 1px solid #FEE2E2; }
    .catalog-btn-delete:hover { background: #EF4444; color: white; }

    /* Product form */
    .product-form-card { background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 18px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 18px 50px -30px rgba(15, 23, 42, 0.35); }
    .pf-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .pf-head h4 { font-size: 15px; font-weight: 700; color: #111827; }
    .pf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field.full { grid-column: 1 / -1; }
    .field label { font-size: 12.5px; font-weight: 600; color: #374151; }
    .field input, .field textarea { padding: 0.6rem 0.85rem; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 13.5px; font-family: inherit; color: #111827; background: white; outline: none; transition: 0.15s; }
    .field input:focus, .field textarea:focus { border-color: #1E3A8A; box-shadow: 0 0 0 3px rgba(30,58,138,0.1); }
    .file-drop { display: flex; align-items: center; gap: 10px; border: 2px dashed #E5E7EB; border-radius: 12px; padding: 1rem 1.25rem; background: #F9FAFB; color: #1E3A8A; font-size: 13px; font-weight: 500; cursor: pointer; transition: 0.15s; }
    .file-drop:hover { border-color: #1E3A8A; background: #EFF6FF; }
    .pf-actions { display: flex; gap: 10px; margin-top: 1.25rem; }
    .form-msg { margin-top: 0.85rem; background: #EFF6FF; color: #1E3A8A; border-radius: 10px; padding: 0.6rem 1rem; font-size: 13px; font-weight: 600; }

    /* Buttons */
    .btn-primary { display: inline-flex; align-items: center; gap: 7px; background: #1E3A8A; color: white; border: none; padding: 0.65rem 1.25rem; border-radius: 10px; font-size: 13.5px; font-weight: 600; font-family: inherit; cursor: pointer; transition: 0.15s; white-space: nowrap; }
    .btn-primary:hover { background: #2563EB; transform: translateY(-1px); box-shadow: 0 4px 14px rgba(30,58,138,0.3); }
    .btn-ghost { display: inline-flex; align-items: center; gap: 7px; background: white; color: #4B5563; border: 1.5px solid #E5E7EB; padding: 0.6rem 1.1rem; border-radius: 10px; font-size: 13.5px; font-weight: 600; font-family: inherit; cursor: pointer; transition: 0.15s; }
    .btn-ghost:hover { background: #F3F4F6; border-color: #D1D5DB; }
    .icon-btn { width: 32px; height: 32px; background: #F3F4F6; border: none; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #4B5563; transition: 0.15s; }
    .icon-btn:hover { background: #EFF6FF; color: #1E3A8A; }

    /* Modal */
    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn 0.2s ease; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .modal-card { background: white; border-radius: 18px; width: 90%; max-width: 500px; box-shadow: 0 24px 80px rgba(0,0,0,0.22); animation: slideUp 0.3s ease; }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    .modal-header { padding: 1.5rem; border-bottom: 1px solid #E5E7EB; display: flex; justify-content: space-between; align-items: center; }
    .modal-header h3 { font-size: 1.25rem; font-weight: 600; color: #111827; margin: 0; }
    .modal-close { background: none; border: none; font-size: 1.75rem; color: #6B7280; cursor: pointer; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 8px; line-height: 1; }
    .modal-close:hover { background: #F3F4F6; color: #111827; }
    .modal-body { padding: 1.5rem; max-height: 60vh; overflow-y: auto; }
    .form-group { margin-bottom: 1.25rem; }
    .form-group label { display: block; font-size: 0.875rem; font-weight: 600; color: #374151; margin-bottom: 0.5rem; }
    .form-group input, .form-group select { width: 100%; padding: 0.75rem; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 0.875rem; font-family: inherit; transition: all 0.2s; background: white; color: #111827; }
    .form-group input:focus, .form-group select:focus { outline: none; border-color: #1E3A8A; box-shadow: 0 0 0 3px rgba(30,58,138,0.1); }
    .checkbox-label { display: flex; align-items: center; gap: 0.625rem; cursor: pointer; font-size: 0.875rem; color: #374151; font-weight: 500; }
    .checkbox-label input[type="checkbox"] { width: 18px; height: 18px; cursor: pointer; accent-color: #1E3A8A; }
    .modal-footer { padding: 1.5rem; border-top: 1px solid #E5E7EB; display: flex; justify-content: flex-end; gap: 0.75rem; background: #F9FAFB; border-radius: 0 0 16px 16px; }
    .btn-secondary { padding: 0.625rem 1.25rem; border: 1.5px solid #E5E7EB; background: white; color: #374151; border-radius: 10px; font-weight: 600; font-size: 0.875rem; cursor: pointer; transition: all 0.2s; font-family: inherit; }
    .btn-secondary:hover { background: #F3F4F6; border-color: #D1D5DB; }

    /* Loading / Empty */
    .loading-wrap, .empty-wrap { display: flex; flex-direction: column; align-items: center; padding: 3rem; gap: 1rem; color: #D1D5DB; text-align: center; }
    .empty-wrap p { font-size: 14px; color: #9CA3AF; }
    .spinner { width: 36px; height: 36px; border: 3px solid #E5E7EB; border-top-color: #1E3A8A; border-radius: 50%; animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Calendar */
    .cal-outer { display: grid; grid-template-columns: 380px 1fr; gap: 1.5rem; max-width: 1100px; align-items: start; }

    /* Left panel */
    .cal-left { display: flex; flex-direction: column; gap: 1rem; }
    .cal-month-nav { display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 14px; padding: 1rem 1.25rem; }
    .cal-month-label { font-size: 1.05rem; font-weight: 600; color: #111827; text-transform: capitalize; }
    .cal-nav-btn { width: 34px; height: 34px; border: none; background: #F3F4F6; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s; color: #374151; }
    .cal-nav-btn:hover { background: #1E3A8A; color: white; }
    .cal-events-panel { background: white; border: 1px solid #E5E7EB; border-radius: 14px; padding: 1.25rem; min-height: 120px; }
    .cal-events-panel.cal-events-empty { display: flex; align-items: center; justify-content: center; color: #9CA3AF; font-size: 13px; }
    .cal-events-title { font-size: 14px; font-weight: 600; color: #111827; margin: 0 0 1rem; }
    .cal-events-list { display: flex; flex-direction: column; gap: 8px; }
    .cal-event-row { display: flex; align-items: flex-start; gap: 10px; padding: 0.75rem 1rem; background: #F9FAFB; border-radius: 10px; border-left: 3px solid #1E3A8A; }
    .cal-event-time { font-size: 12px; font-weight: 700; color: #1E3A8A; min-width: 44px; padding-top: 1px; }
    .cal-event-info { flex: 1; }
    .cal-event-name { font-size: 13.5px; font-weight: 600; color: #111827; }
    .cal-event-desc { font-size: 12px; color: #6B7280; margin-top: 2px; }
    .cal-event-del { background: none; border: none; cursor: pointer; color: #D1D5DB; padding: 2px; border-radius: 4px; transition: color 0.15s; flex-shrink: 0; }
    .cal-event-del:hover { color: #EF4444; }
    .cal-no-events { font-size: 13px; color: #9CA3AF; text-align: center; padding: 0.75rem 0; }

    /* Right panel — grid */
    .cal-right { background: white; border: 1px solid #E5E7EB; border-radius: 14px; padding: 1.25rem; }
    .cal-grid-wrap { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
    .cal-day-header { text-align: center; font-size: 0.7rem; font-weight: 600; color: #6B7280; padding: 0.4rem 0; text-transform: uppercase; }
    .cal-day { aspect-ratio: 1; border: 1.5px solid #E5E7EB; border-radius: 8px; padding: 0.35rem; cursor: pointer; transition: all 0.15s; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; background: white; min-width: 0; }
    .cal-day:hover { border-color: #1E3A8A; background: #EFF6FF; }
    .cal-day.other-month { opacity: 0.3; }
    .cal-day.today { background: #EFF6FF; border-color: #1E3A8A; }
    .cal-day.selected { background: #1E3A8A; border-color: #1E3A8A; color: white; }
    .cal-day.has-events { border-color: #1E3A8A; }
    .cal-day-number { font-size: 0.8rem; font-weight: 500; }
    .cal-day-events { display: flex; gap: 2px; margin-top: auto; }
    .event-dot { width: 4px; height: 4px; border-radius: 50%; background: #1E3A8A; }
    .cal-day.selected .event-dot { background: white; }

    /* Réclamations */
    .reclamations-list { display: flex; flex-direction: column; gap: 1rem; }
    .reclamation-card { background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #E5E7EB; transition: all 0.2s; }
    .reclamation-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); border-color: #1E3A8A; }
    .reclamation-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .reclamation-user { display: flex; align-items: center; gap: 0.75rem; }
    .reclamation-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #1E3A8A, #3B82F6); color: white; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.875rem; }
    .reclamation-name { font-size: 0.875rem; font-weight: 600; color: #111827; }
    .reclamation-role { font-size: 0.75rem; color: #6B7280; }
    .reclamation-status { padding: 0.375rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
    .reclamation-status.pending { background: #FEF3C7; color: #D97706; }
    .reclamation-status.resolved { background: #D1FAE5; color: #059669; }
    .reclamation-body h4 { font-size: 1rem; font-weight: 600; color: #111827; margin-bottom: 0.5rem; }
    .reclamation-body p { font-size: 0.875rem; color: #6B7280; line-height: 1.5; margin-bottom: 0.75rem; }
    .reclamation-date { font-size: 0.75rem; color: #9CA3AF; }
    .reclamation-actions { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #E5E7EB; display: flex; gap: 0.75rem; }
    .empty-state { text-align: center; padding: 3rem; color: #9CA3AF; }

    /* Section headers */
    .rec-section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.875rem; }
    .rec-history-head { cursor: pointer; }
    .rec-section-title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #111827; }
    .rec-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .pending-dot { background: #F59E0B; }
    .resolved-dot { background: #9CA3AF; }
    .rec-section-count { background: #F3F4F6; color: #6B7280; font-size: 11.5px; font-weight: 700; padding: 1px 8px; border-radius: 20px; }
    .rec-collapse-btn { display: flex; align-items: center; gap: 5px; background: none; border: 1px solid #E5E7EB; border-radius: 8px; padding: 0.35rem 0.75rem; font-size: 12.5px; font-weight: 500; color: #6B7280; cursor: pointer; transition: all 0.15s; }
    .rec-collapse-btn:hover { border-color: #1E3A8A; color: #1E3A8A; }
    .rec-empty { display: flex; align-items: center; gap: 10px; padding: 1.25rem 1.5rem; background: white; border: 1px solid #E5E7EB; border-radius: 12px; color: #9CA3AF; font-size: 13.5px; }
    .rec-history-list { opacity: 0.8; }
    .rec-resolved-card { background: #FAFAFA !important; }
    .rec-resolved-card:hover { border-color: #D1D5DB !important; box-shadow: none !important; }
    .resolved-avatar { background: linear-gradient(135deg, #9CA3AF, #D1D5DB) !important; }

    /* ── Audit Logs ──────────────────────────────────────────────────── */
    .logs-toolbar { display: flex; align-items: center; gap: 10px; margin-bottom: 1.25rem; flex-wrap: wrap; }
    .logs-search { display: flex; align-items: center; gap: 8px; background: white; border: 1.5px solid #E5E7EB; border-radius: 10px; padding: 0.6rem 1rem; flex: 1; min-width: 260px; }
    .logs-search svg { color: #9CA3AF; flex-shrink: 0; }
    .logs-search input { border: none; outline: none; font-size: 13.5px; font-family: inherit; color: #111827; width: 100%; background: transparent; }
    .logs-filter-select { padding: 0.6rem 0.9rem; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 13px; font-family: inherit; color: #374151; background: white; cursor: pointer; outline: none; }
    .logs-filter-select:focus { border-color: #1E3A8A; }

    .logs-table { background: white; border-radius: 14px; border: 1px solid #E5E7EB; overflow: hidden; }
    .logs-head { display: grid; grid-template-columns: 130px 160px 100px 130px 1fr 100px; padding: 0.7rem 1.25rem; background: #F9FAFB; border-bottom: 1px solid #E5E7EB; font-size: 11px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px; }
    .logs-row { display: grid; grid-template-columns: 130px 160px 100px 130px 1fr 100px; padding: 0.8rem 1.25rem; border-bottom: 1px solid #F3F4F6; font-size: 13px; color: #374151; align-items: center; transition: background 0.1s; }
    .logs-row:last-child { border-bottom: none; }
    .logs-row:hover { background: #F8FAFF; }

    .log-date { font-family: monospace; font-size: 12px; color: #6B7280; }
    .log-user { display: flex; align-items: center; gap: 8px; font-weight: 500; }
    .log-avatar { width: 26px; height: 26px; border-radius: 50%; background: #1E3A8A; color: white; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; flex-shrink: 0; }
    .log-desc { font-size: 12.5px; color: #374151; }
    .log-ip { font-family: monospace; font-size: 11.5px; color: #9CA3AF; }

    .log-action-badge { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 20px; font-size: 11.5px; font-weight: 600; white-space: nowrap; }
    .log-action-login    { background: #D1FAE5; color: #059669; }
    .log-action-logout   { background: #F3F4F6; color: #6B7280; }
    .log-action-approved { background: #D1FAE5; color: #059669; }
    .log-action-rejected { background: #FEE2E2; color: #DC2626; }
    .log-action-created  { background: #DBEAFE; color: #1E3A8A; }
    .log-action-encours  { background: #FEF3C7; color: #D97706; }
    .log-action-delete   { background: #FEE2E2; color: #DC2626; }
    .log-action-default  { background: #F3F4F6; color: #6B7280; }

    .log-role-badge { display: inline-flex; padding: 2px 8px; border-radius: 20px; font-size: 11px; font-weight: 600; }
    .log-role-admin   { background: #EFF6FF; color: #1E3A8A; }
    .log-role-qualite { background: #FEF3C7; color: #D97706; }
    .log-role-client  { background: #F0FDF4; color: #059669; }

    .logs-count { margin-top: 0.75rem; font-size: 12.5px; color: #9CA3AF; text-align: right; }

    /* ── Reports ─────────────────────────────────────────────────────── */
    .report-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 1.5rem; }
    .report-kpi-card { background: white; border: 1px solid #E5E7EB; border-radius: 14px; padding: 1.1rem 1.25rem; display: flex; align-items: center; gap: 1rem; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }
    .rk-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .rk-body { display: flex; flex-direction: column; gap: 2px; }
    .rk-val { font-size: 20px; font-weight: 700; color: #111827; line-height: 1; }
    .rk-label { font-size: 12px; color: #6B7280; font-weight: 500; }
    .rk-sub { font-size: 11px; color: #9CA3AF; }
    .report-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .report-bars { display: flex; flex-direction: column; gap: 12px; margin-top: 1rem; }
    .report-bar-row { display: flex; align-items: center; gap: 10px; }
    .report-bar-label { font-size: 13px; color: #374151; width: 140px; flex-shrink: 0; }
    .report-bar-track { flex: 1; background: #F3F4F6; border-radius: 99px; height: 8px; overflow: hidden; }
    .report-bar-fill { height: 100%; border-radius: 99px; transition: width 0.6s ease; min-width: 2px; }
    .report-bar-count { font-size: 13px; font-weight: 700; color: #111827; width: 28px; text-align: right; flex-shrink: 0; }
    .report-bar-pct { font-size: 12px; color: #9CA3AF; width: 36px; text-align: right; flex-shrink: 0; }
    .report-empty { font-size: 13px; color: #9CA3AF; text-align: center; padding: 1rem 0; }
    .report-finance { display: flex; flex-direction: column; gap: 0; margin-top: 1rem; }
    .rf-row { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid #F3F4F6; }
    .rf-row:last-child { border-bottom: none; }
    .rf-label { font-size: 13.5px; color: #6B7280; }
    .rf-val { font-size: 15px; font-weight: 700; color: #111827; }
    .rf-val.green { color: #059669; }
    .rf-val.red { color: #DC2626; }

    /* ── Purchases modal ─────────────────────────────────────────────── */
    .purchases-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1.5rem; }
    .purchases-modal { background: white; border-radius: 18px; width: 100%; max-width: 1000px; max-height: 85vh; display: flex; flex-direction: column; box-shadow: 0 24px 80px rgba(0,0,0,0.18); overflow: hidden; }
    .purchases-modal-head { display: flex; justify-content: space-between; align-items: flex-start; padding: 1.5rem 1.75rem 1.25rem; border-bottom: 1px solid #F3F4F6; flex-shrink: 0; }
    .purchases-modal-head h2 { font-size: 18px; font-weight: 700; color: #111827; margin: 0 0 4px; }
    .purchases-modal-head p { font-size: 13px; color: #6B7280; margin: 0; }
    .purchases-close { background: #F3F4F6; border: none; border-radius: 8px; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #6B7280; transition: all 0.15s; flex-shrink: 0; }
    .purchases-close:hover { background: #E5E7EB; color: #111827; }
    .purchases-toolbar { display: flex; align-items: center; gap: 12px; padding: 1rem 1.75rem; border-bottom: 1px solid #F3F4F6; flex-shrink: 0; }
    .purchases-search { display: flex; align-items: center; gap: 8px; background: #F9FAFB; border: 1.5px solid #E5E7EB; border-radius: 10px; padding: 0.55rem 1rem; flex: 1; }
    .purchases-search svg { color: #9CA3AF; flex-shrink: 0; }
    .purchases-search input { border: none; outline: none; font-size: 13.5px; font-family: inherit; color: #111827; width: 100%; background: transparent; }
    .purchases-total-badge { font-size: 13px; color: #6B7280; white-space: nowrap; }
    .purchases-total-badge strong { color: #111827; }
    .purchases-loading { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 3rem; color: #6B7280; }
    .purchases-empty { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; padding: 3rem; color: #9CA3AF; }
    .purchases-table-wrap { overflow-y: auto; flex: 1; }
    .purchases-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    .purchases-table thead tr { background: #F9FAFB; border-bottom: 1px solid #E5E7EB; }
    .purchases-table th { padding: 0.75rem 1rem; text-align: left; font-size: 11px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap; }
    .purchases-table tbody tr { border-bottom: 1px solid #F3F4F6; transition: background 0.1s; }
    .purchases-table tbody tr:hover { background: #F9FAFB; }
    .purchases-table tbody tr:last-child { border-bottom: none; }
    .purchases-table td { padding: 0.875rem 1rem; color: #374151; vertical-align: middle; }
    .p-id { font-family: monospace; font-size: 12px; color: #9CA3AF; }
    .p-user { display: flex; align-items: center; gap: 10px; }
    .p-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #1E3A8A, #3B82F6); color: white; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .p-name { font-weight: 600; color: #111827; font-size: 13.5px; }
    .p-uid { font-size: 11px; color: #9CA3AF; }
    .p-product { font-weight: 500; color: #111827; }
    .p-code { background: #F3F4F6; color: #374151; font-family: monospace; font-size: 12px; padding: 2px 8px; border-radius: 6px; }
    .p-price { font-weight: 700; color: #059669; }
    .p-serial { font-family: monospace; font-size: 12px; color: #6B7280; }
    .p-date { font-size: 12.5px; color: #6B7280; white-space: nowrap; }
    .p-status { display: inline-flex; padding: 2px 10px; border-radius: 20px; font-size: 11.5px; font-weight: 600; background: #F3F4F6; color: #6B7280; }
    .p-status.active { background: #D1FAE5; color: #059669; }

    /* Responsive */
    @media (max-width: 1200px) {
      .grid-welcome { grid-template-columns: 1fr 1fr; }
      .card-welcome { grid-column: 1 / -1; }
      .grid-bottom { grid-template-columns: 1fr 1fr; }
      .stats-row { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 900px) {
      .sidebar { display: none; }
      .grid-bottom { grid-template-columns: 1fr; }
      .analytics-charts { grid-template-columns: 1fr; }
      .grid-welcome { grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .content { padding: 1rem; }
      .stats-row { grid-template-columns: 1fr; }
      .catalog-products-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminPanelComponent implements OnInit {
  activeTab = 'dashboard';
  sidebarCollapsed = false;
  sidebarSearch = '';
  users: User[] = [];
  products: any[] = [];
  loading = false;
  loadingUsers = false;
  loadingProducts = false;
  productFormVisible = false;
  productModalVisible = false;
  editingProductId: number | null = null;
  productMessage = '';
  productForm: ProductDTO = this.emptyProductForm();
  selectedProductFile: File | null = null;
  
  userSearchTerm = '';
  userFilterRole = 'all';
  userFilterStatus = 'all';
  userModalVisible = false;
  userModalTitle = '';
  editingUser: User | null = null;
  currentUser: User | null = null;
  
  currentDate = new Date();
  selectedDate: string | null = null;
  calendarDays: any[] = [];
  weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  events: any[] = [];
  eventModalVisible = false;
  newEvent: any = null;
  
  reclamations: any[] = [];
  filteredReclamations: any[] = [];
  reclamationFilter = 'all';
  reclamationsCount = 0;
  recHistoryExpanded = false;

  get pendingReclamations(): any[] {
    return this.reclamations.filter(r => r.status === 'pending');
  }

  onPurchaseSortFieldChange(val: any): void {
    this.purchaseSortField = val;
    this.cdr.markForCheck();
  }

  togglePurchaseSortDir(): void {
    this.purchaseSortDir = this.purchaseSortDir === 'desc' ? 'asc' : 'desc';
    this.cdr.markForCheck();
  }

  get resolvedReclamations(): any[] {
    return this.reclamations.filter(r => r.status === 'resolved');
  }
  totalRevenue = 0;
  totalPurchases = 0;

  // Purchases modal
  purchasesModalVisible = false;
  allPurchases: any[] = [];
  loadingPurchases = false;
  purchaseSearch = '';
  purchaseSortField: 'date' | 'price' | 'none' = 'none';
  purchaseSortDir: 'asc' | 'desc' = 'desc';

  // Top products widgets
  topPurchasedProducts: any[] = [];
  topReturnedProducts: any[] = [];

  get filteredPurchases(): any[] {
    const q = this.purchaseSearch.trim().toLowerCase();
    let list = q ? this.allPurchases.filter(p =>
      (p.userName || '').toLowerCase().includes(q) ||
      (p.productName || '').toLowerCase().includes(q) ||
      (p.productCode || '').toLowerCase().includes(q) ||
      String(p.userId).includes(q)
    ) : [...this.allPurchases];

    // sorting
    if (this.purchaseSortField !== 'none') {
      list.sort((a, b) => {
        let diff = 0;
        if (this.purchaseSortField === 'date') {
          diff = new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime();
        } else if (this.purchaseSortField === 'price') {
          diff = (a.pricePaid || 0) - (b.pricePaid || 0);
        }
        return this.purchaseSortDir === 'desc' ? -diff : diff;
      });
    }

    return list;
  }

  // ── Purchases / analytics helpers
  private loadAllPurchases(): void {
    this.purchaseService.getAllPurchases().subscribe({
      next: (p) => { this.allPurchases = p || []; this.computeTopPurchased(); this.cdr.markForCheck(); },
      error: () => { this.allPurchases = []; this.cdr.markForCheck(); }
    });
  }

  private resolveTopProductImageUrl(productId: number, productCode: string, productName: string, currentImageUrl: string | null): string | null {
    if (currentImageUrl) return currentImageUrl;

    const match = this.products.find(product => {
      if (productId && product.id === productId) return true;
      if (productCode && product.code === productCode) return true;
      if (productName && product.nom === productName) return true;
      return false;
    });

    return match?.imageUrl || null;
  }

  private computeTopPurchased(): void {
    const map = new Map<number, any>();
    for (const p of this.allPurchases) {
      const id = p.productId || p.product?.id || 0;
      const name = p.productName || (p.product && p.product.nom) || p.productNom || 'Produit inconnu';
      const code = p.productCode || (p.product && p.product.code) || p.productCode || '';
      const imageUrl = this.resolveTopProductImageUrl(id, code, name, p.imageUrl || p.product?.imageUrl || p.productImageUrl || null);
      const entry = map.get(id) || { productId: id, productName: name, productCode: code, imageUrl, count: 0, revenue: 0 };
      if (!entry.imageUrl && imageUrl) entry.imageUrl = imageUrl;
      entry.count += 1;
      entry.revenue += (p.pricePaid || p.price || 0);
      map.set(id, entry);
    }
    this.topPurchasedProducts = Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 3);
  }

  private computeTopReturned(): void {
    const map = new Map<number, any>();
    for (const r of this.allReturns || []) {
      const id = r.produit?.id || r.productId || r.produitId || 0;
      const name = r.produit?.nom || r.productNom || r.produitNom || 'Produit inconnu';
      const code = r.produit?.code || r.productCode || r.produitCode || '';
      const imageUrl = this.resolveTopProductImageUrl(id, code, name, r.produit?.imageUrl || r.imageUrl || r.productImageUrl || null);
      const entry = map.get(id) || { productId: id, productName: name, productCode: code, imageUrl, returns: 0 };
      if (!entry.imageUrl && imageUrl) entry.imageUrl = imageUrl;
      entry.returns += 1;
      map.set(id, entry);
    }
    this.topReturnedProducts = Array.from(map.values()).sort((a, b) => b.returns - a.returns).slice(0, 3);
  }
  
  // Returns statistics
  totalReturns = 0;
  returnsInitie = 0;
  returnsApprouve = 0;
  returnsRejete = 0;

  // Product reviews (real data)
  productReviews: Map<number, ProductReview[]> = new Map();
  expandedAdminReviews: Set<number> = new Set();

  @ViewChild('productFileInput') productFileInput!: ElementRef<HTMLInputElement>;

  // All returns data (loaded by loadReturnsStats)
  allReturns: any[] = [];

  get tabLabel(): string {
    const map: Record<string, string> = {
      dashboard: 'Dashboard',
      analytics: 'Analytique',
      users: 'Utilisateurs',
      products: 'Produits',
      calendar: 'Calendrier',
      reclamations: 'Réclamations',
      reports: 'Rapports'
    };
    return map[this.activeTab] ?? 'Dashboard';
  }

  constructor(
    private productService: ProductApiService,
    private uploadService: UploadService,
    private userService: UserService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private purchaseService: PurchaseService,
    private reclamationService: ReclamationService,
    private notificationService: NotificationService,
    private calendarEventService: CalendarEventService,
    private returnsService: ReturnsService,
    private http: HttpClient,
    private reviewService: ReviewService,
    private router: Router
  ) {}

  logout(): void {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadUsers();
    this.loadProducts();
    this.loadRevenue();
    this.loadReclamations();
    this.loadCalendarEvents();
    this.loadReturnsStats();
    this.loadAllPurchases();
    this.generateCalendar();
  }

  loadUsers(): void {
    this.loadingUsers = true;
    this.cdr.markForCheck();
    this.userService.getAll().subscribe({
      next: users => { 
        this.users = users; 
        this.loadingUsers = false; 
        this.updateAnalytics(); 
        this.cdr.markForCheck(); 
      },
      error: () => { 
        this.users = []; 
        this.loadingUsers = false; 
        this.cdr.markForCheck(); 
      }
    });
  }

  loadProducts(): void {
    this.loadingProducts = true;
    this.cdr.markForCheck();
    this.productService.getAll().subscribe({
      next: p => { 
        this.products = p; 
        this.loadingProducts = false; 
        this.computeTopPurchased();
        this.computeTopReturned();
        this.cdr.markForCheck();
        // Load real reviews for each product
        p.forEach(product => { if (product.id) this.loadProductReviews(product.id); });
      },
      error: () => { 
        this.products = []; 
        this.loadingProducts = false; 
        this.cdr.markForCheck(); 
      }
    });
  }

  loadProductReviews(productId: number): void {
    this.reviewService.getProductReviews(productId).subscribe({
      next: (reviews) => {
        this.productReviews.set(productId, reviews);
        this.cdr.markForCheck();
      },
      error: () => { this.productReviews.set(productId, []); }
    });
  }

  getProductStars(productId: number): string {
    const reviews = this.productReviews.get(productId) || [];
    if (reviews.length === 0) return '☆☆☆☆☆';
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const full = Math.floor(avg);
    const half = avg - full >= 0.5 ? 1 : 0;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half);
  }

  getProductAvgRating(productId: number): number {
    const reviews = this.productReviews.get(productId) || [];
    if (reviews.length === 0) return 0;
    return Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10;
  }

  getProductReviewCount(productId: number): number {
    return (this.productReviews.get(productId) || []).length;
  }
  
  get filteredUsers(): User[] {
    return this.users.filter(user => {
      const searchMatch = !this.userSearchTerm || 
        user.nom.toLowerCase().includes(this.userSearchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(this.userSearchTerm.toLowerCase());
      const roleMatch = this.userFilterRole === 'all' || user.role === this.userFilterRole;
      const statusMatch = this.userFilterStatus === 'all' || 
        (this.userFilterStatus === 'active' && user.actif) ||
        (this.userFilterStatus === 'inactive' && !user.actif);
      return searchMatch && roleMatch && statusMatch;
    });
  }

  updateAnalytics(): void {
    this.cdr.markForCheck();
  }

  getActiveCount(): number {
    return this.users.filter(u => u.actif).length;
  }

  getAdminPct(): number {
    if (!this.users.length) return 0;
    return Math.round(this.users.filter(u => u.role === 'ADMIN').length / this.users.length * 100);
  }
  getQualitePct(): number {
    if (!this.users.length) return 0;
    return Math.round(this.users.filter(u => u.role === 'EMPLOYE_QUALITE').length / this.users.length * 100);
  }
  getClientPct(): number {
    if (!this.users.length) return 0;
    return Math.round(this.users.filter(u => u.role === 'CLIENT').length / this.users.length * 100);
  }

  createUser(): void {
    this.editingUser = { id: 0, nom: '', email: '', role: 'CLIENT', actif: true, dateCreation: new Date().toISOString() };
    this.userModalVisible = true;
    this.userModalTitle = 'Nouvel Utilisateur';
  }

  editUser(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (user) { this.editingUser = { ...user }; this.userModalVisible = true; this.userModalTitle = 'Modifier l\'utilisateur'; }
  }

  saveUser(): void {
    if (!this.editingUser) return;
    if (!this.editingUser.nom || !this.editingUser.email || !this.editingUser.role) { alert('Veuillez remplir tous les champs obligatoires'); return; }
    if (this.editingUser.id === 0) {
      this.userService.create(this.editingUser).subscribe({ 
        next: (user) => { 
          this.users.push(user); 
          this.userModalVisible = false; 
          this.editingUser = null; 
          this.updateAnalytics(); 
          this.cdr.markForCheck();
        }, 
        error: (err) => { console.error(err); alert('Erreur lors de la création'); } 
      });
    } else {
      this.userService.update(this.editingUser.id, this.editingUser).subscribe({ 
        next: (updated) => { 
          const index = this.users.findIndex(u => u.id === this.editingUser!.id); 
          if (index !== -1) this.users[index] = updated; 
          this.userModalVisible = false; 
          this.editingUser = null; 
          this.cdr.markForCheck();
        }, 
        error: (err) => { console.error(err); alert('Erreur lors de la modification'); } 
      });
    }
  }

  cancelUserEdit(): void { this.userModalVisible = false; this.editingUser = null; this.cdr.markForCheck(); }

  deleteUser(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (user && confirm(`Supprimer ${user.nom}?`)) {
      this.userService.delete(userId).subscribe({ 
        next: () => { 
          this.users = this.users.filter(u => u.id !== userId); 
          this.updateAnalytics(); 
          this.cdr.markForCheck();
        }, 
        error: () => alert('Erreur') 
      });
    }
  }

  deactivateUser(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (user && confirm(`${user.actif ? 'Désactiver' : 'Activer'} cet utilisateur?`)) {
      this.userService.toggleActif(userId).subscribe({
        next: (updated) => {
          const idx = this.users.findIndex(u => u.id === userId);
          if (idx !== -1) this.users[idx] = updated;
          this.updateAnalytics();
          this.cdr.markForCheck();
        },
        error: () => alert('Erreur lors du changement de statut')
      });
    }
  }

  openProductForm(): void { this.productForm = this.emptyProductForm(); this.editingProductId = null; this.productModalVisible = true; this.productMessage = ''; this.selectedProductFile = null; this.cdr.markForCheck(); }
  closeProductForm(): void { this.productFormVisible = false; this.productModalVisible = false; this.productForm = this.emptyProductForm(); this.selectedProductFile = null; this.cdr.markForCheck(); }
  resetProductForm(): void { this.editingProductId = null; this.productForm = this.emptyProductForm(); this.productMessage = ''; this.selectedProductFile = null; this.cdr.markForCheck(); }

  onProductFileSelected(event: any): void {
    const f = event.target.files?.[0];
    if (f) {
      this.selectedProductFile = f;
      this.uploadService.upload(f).subscribe({ 
        next: (response: any) => { 
          const imageUrl = response.url || response.imageUrl || `/api/uploads/files/${response.filename}`; 
          this.productForm.imageUrl = imageUrl; 
          this.productMessage = '✅ Image uploaded'; 
          this.cdr.markForCheck();
        }, 
        error: () => { 
          this.productMessage = '❌ Upload failed'; 
          this.cdr.markForCheck();
        } 
      });
    }
  }

  saveProduct(): void {
    if (!this.productForm.code || !this.productForm.nom) { this.productMessage = 'Code et nom obligatoires.'; this.cdr.markForCheck(); return; }
    const payload = { ...this.productForm, prix: Number(this.productForm.prix) || 0, stockActuel: Number(this.productForm.stockActuel) || 0 };
    const req = this.editingProductId ? this.productService.update(this.editingProductId, payload) : this.productService.create(payload);
    req.subscribe({ 
      next: () => { 
        this.resetProductForm(); 
        this.productModalVisible = false; 
        this.loadProducts(); 
        this.productMessage = ''; 
        this.cdr.markForCheck();
      }, 
      error: () => { 
        this.productMessage = "Impossible d'enregistrer."; 
        this.cdr.markForCheck();
      } 
    });
  }

  editProduct(id: number): void {
    const p = this.products.find(x => x.id === id);
    if (p) { this.editingProductId = id; this.productForm = { id: p.id, code: p.code, nom: p.nom, description: p.description || '', prix: p.prix, stockActuel: p.stockActuel, imageUrl: p.imageUrl || '' }; this.productModalVisible = true; this.productMessage = ''; this.cdr.markForCheck(); }
  }

  deleteProduct(id: number): void { if (confirm("Supprimer ce produit?")) this.productService.delete(id).subscribe({ next: () => this.loadProducts(), error: () => alert("Impossible de supprimer.") }); }

  getUserInitials(n: string): string { return n.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2); }
  getRoleDisplayName(role: string): string { return ({ ADMIN: 'Admin', EMPLOYE_QUALITE: 'Qualité', CLIENT: 'Client' } as any)[role] ?? role; }
  getRoleCssClass(role: string): string { return role.toLowerCase().replace('_', '-'); }

  get currentMonthYear(): string { return this.currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); }

  generateCalendar(): void {
    const year = this.currentDate.getFullYear(), month = this.currentDate.getMonth();
    const firstDay = new Date(year, month, 1), lastDay = new Date(year, month + 1, 0), prevLastDay = new Date(year, month, 0);
    const firstDayOfWeek = (firstDay.getDay() + 6) % 7, daysInMonth = lastDay.getDate(), daysInPrevMonth = prevLastDay.getDate();
    this.calendarDays = [];
    for (let i = firstDayOfWeek - 1; i >= 0; i--) { const day = daysInPrevMonth - i; const date = this.toLocalDateStr(year, month - 1, day); this.calendarDays.push({ day, date, currentMonth: false, isToday: false, events: this.getEventsForDate(date) }); }
    const today = this.toLocalDateStr(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
    for (let day = 1; day <= daysInMonth; day++) { const date = this.toLocalDateStr(year, month, day); this.calendarDays.push({ day, date, currentMonth: true, isToday: date === today, events: this.getEventsForDate(date) }); }
    const remainingDays = 42 - this.calendarDays.length;
    for (let day = 1; day <= remainingDays; day++) { const date = this.toLocalDateStr(year, month + 1, day); this.calendarDays.push({ day, date, currentMonth: false, isToday: false, events: this.getEventsForDate(date) }); }
  }

  /** Returns YYYY-MM-DD using local time — avoids UTC timezone shift from toISOString() */
  private toLocalDateStr(year: number, month: number, day: number): string {
    const d = new Date(year, month, day);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  previousMonth(): void { this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1); this.generateCalendar(); }
  nextMonth(): void { this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1); this.generateCalendar(); }
  selectDate(date: string): void { this.selectedDate = date; this.cdr.markForCheck(); }
  getEventsForDate(date: string): any[] { return this.events.filter(e => e.date === date); }

  formatSelectedDate(dateStr: string | null): string {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return `${day} ${months[date.getMonth()]} ${year}`;
  }

  openEventModal(): void { 
    const now = new Date();
    const todayStr = this.toLocalDateStr(now.getFullYear(), now.getMonth(), now.getDate());
    this.newEvent = { date: this.selectedDate || todayStr, time: '09:00', title: '', description: '' }; 
    this.eventModalVisible = true; 
    this.cdr.markForCheck();
  }

  saveEvent(): void {
    if (!this.newEvent || !this.newEvent.title.trim()) { alert('Veuillez remplir le titre'); return; }
    if (!this.newEvent.date) { alert('Veuillez sélectionner une date'); return; }
    const userId = this.currentUser?.id;
    if (!userId) { alert('Utilisateur non connecté'); return; }
    this.calendarEventService.create(
      userId,
      this.newEvent.title.trim(),
      this.newEvent.description?.trim() || '',
      this.newEvent.date,
      this.newEvent.time || '09:00'
    ).subscribe({
      next: (saved) => { 
        this.events = [...this.events, { id: saved.id, date: saved.date, time: saved.time, title: saved.title, description: saved.description }]; 
        this.eventModalVisible = false; 
        this.newEvent = null; 
        this.generateCalendar(); 
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Erreur sauvegarde événement:', err);
        alert('Erreur lors de la sauvegarde: ' + (err?.error?.message || err?.message || 'Erreur inconnue'));
      }
    });
  }

  cancelEvent(): void { this.eventModalVisible = false; this.newEvent = null; this.cdr.markForCheck(); }

  deleteEvent(eventId: number): void {
    if (confirm('Supprimer cet événement?')) {
      this.calendarEventService.delete(eventId).subscribe({
        next: () => { 
          this.events = this.events.filter(e => e.id !== eventId); 
          this.generateCalendar(); 
          this.cdr.markForCheck();
        },
        error: () => alert('Erreur lors de la suppression')
      });
    }
  }

  loadCalendarEvents(): void {
    if (!this.currentUser) return;
    this.calendarEventService.getUserEvents(this.currentUser.id).subscribe({
      next: (evts) => { 
        this.events = evts.map(e => ({ id: e.id, date: e.date, time: e.time, title: e.title, description: e.description })); 
        this.generateCalendar(); 
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  loadRevenue(): void {
    this.purchaseService.getRevenue().subscribe({
      next: (stats) => { 
        this.totalRevenue = stats.totalRevenue; 
        this.totalPurchases = stats.totalPurchases; 
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  loadMockReclamations(): void { this.loadReclamations(); }

  loadReclamations(): void {
    this.reclamationService.getAll().subscribe({
      next: (recs) => {
        this.reclamations = recs.map(r => ({ id: r.id, userName: r.clientNom, userRole: 'CLIENT', subject: r.sujet, message: r.description, date: new Date(r.dateCreation), status: r.statut === 'OUVERTE' || r.statut === 'EN_COURS' ? 'pending' : 'resolved', reponse: r.reponse }));
        this.filterReclamations();
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  filterReclamations(): void { 
    this.filteredReclamations = this.reclamationFilter === 'all' ? this.reclamations : this.reclamations.filter(r => r.status === this.reclamationFilter); 
    this.reclamationsCount = this.reclamations.filter(r => r.status === 'pending').length; 
    this.cdr.markForCheck();
  }

  resolveReclamation(id: number): void {
    const r = this.reclamations.find(r => r.id === id);
    if (r) {
      this.reclamationService.updateStatut(id, 'RESOLUE').subscribe({
        next: () => { 
          r.status = 'resolved'; 
          this.filterReclamations(); 
          this.cdr.markForCheck();
        },
        error: () => alert('Erreur')
      });
    }
  }

  getProductGradient(p: any): string { const g = ['linear-gradient(135deg,#1E3A8A,#3B82F6)', 'linear-gradient(135deg,#0891B2,#06B6D4)', 'linear-gradient(135deg,#BE185D,#EC4899)']; return g[p.id % g.length]; }
  private emptyProductForm(): ProductDTO { return { code: '', nom: '', description: '', prix: 0, stockActuel: 0, imageUrl: '' }; }

  // ── Reports helpers ────────────────────────────────────────────────────────
  get returnStatusReport(): { label: string; count: number; pct: number; color: string }[] {
    const statuses = [
      { key: 'INITIE', label: 'Initiés', color: '#6B7280' },
      { key: 'EN_ATTENTE_QUALITE', label: 'En attente qualité', color: '#F59E0B' },
      { key: 'APPROUVE', label: 'Approuvés', color: '#059669' },
      { key: 'REJETE', label: 'Rejetés', color: '#DC2626' },
      { key: 'TRAITE', label: 'Traités', color: '#3B82F6' },
    ];
    return statuses.map(s => {
      const count = this.countByReturnStatus(s.key);
      const pct = this.totalReturns > 0 ? Math.round(count / this.totalReturns * 100) : 0;
      return { label: s.label, count, pct, color: s.color };
    });
  }

  getRecPct(statut: string): number {
    if (this.reclamations.length === 0) return 0;
    return Math.round(this.countByReclamationStatus(statut) / this.reclamations.length * 100);
  }

  printReport(): void {
    window.print();
  }

  openPurchasesModal(): void {
    this.purchasesModalVisible = true;
    this.purchaseSearch = '';
    this.cdr.markForCheck();
    if (this.allPurchases.length === 0) {
      this.loadingPurchases = true;
      this.purchaseService.getAllPurchases().subscribe({
        next: (purchases) => {
          this.allPurchases = purchases;
          this.loadingPurchases = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.loadingPurchases = false;
          this.cdr.markForCheck();
        }
      });
    }
  }

  closePurchasesModal(): void {
    this.purchasesModalVisible = false;
    this.cdr.markForCheck();
  }

  toggleAdminReviews(productId: number): void {
    if (this.expandedAdminReviews.has(productId)) {
      this.expandedAdminReviews.delete(productId);
    } else {
      this.expandedAdminReviews.add(productId);
    }
    this.cdr.markForCheck();
  }

  isAdminReviewsExpanded(productId: number): boolean {
    return this.expandedAdminReviews.has(productId);
  }

  getAdminProductReviews(productId: number): any[] {
    return this.productReviews.get(productId) || [];
  }

  adminStarsFromRating(rating: number): string {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  getAdminInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
  }

  loadReturnsStats(): void {
    this.returnsService.getAll().subscribe({
      next: (returns) => {
        this.allReturns = returns;
        this.totalReturns = returns.length;
        this.returnsInitie = returns.filter((r: any) => r.etatTraitement === 'INITIE' || r.etatTraitement === 'EN_ATTENTE_QUALITE').length;
        this.returnsApprouve = returns.filter((r: any) => r.etatTraitement === 'APPROUVE').length;
        this.returnsRejete = returns.filter((r: any) => r.etatTraitement === 'REJETE').length;
        this.computeTopReturned();
        this.cdr.markForCheck();
      },
      error: () => {
        this.allReturns = [];
        this.totalReturns = 0;
        this.returnsInitie = 0;
        this.returnsApprouve = 0;
        this.returnsRejete = 0;
        this.computeTopReturned();
        this.cdr.markForCheck();
      }
    });
  }

  // ── Analytics helpers ──────────────────────────────────────────────────────
  countByReturnStatus(status: string): number {
    return this.allReturns.filter((r: any) => r.etatTraitement === status).length;
  }

  getReturnPct(status: string): number {
    if (this.totalReturns === 0) return 0;
    return Math.round(this.countByReturnStatus(status) / this.totalReturns * 100);
  }

  getApprovalRate(): number {
    if (this.totalReturns === 0) return 0;
    return Math.round(this.returnsApprouve / this.totalReturns * 100);
  }

  countByRole(role: string): number {
    return this.users.filter(u => u.role === role).length;
  }

  countByReclamationStatus(statut: string): number {
    return this.reclamations.filter((r: any) => r.statut === statut || r.status === statut.toLowerCase()).length;
  }

  // Donut chart helpers for user roles
  getRoleDonutDash(role: string): string {
    const circumference = 2 * Math.PI * 46; // r=46
    if (this.users.length === 0) return `0 ${circumference}`;
    const pct = this.countByRole(role) / this.users.length;
    const dash = circumference * pct;
    return `${dash} ${circumference - dash}`;
  }

  getRoleDonutOffset(role: string): string {
    const circumference = 2 * Math.PI * 46;
    const roles = ['ADMIN', 'EMPLOYE_QUALITE', 'CLIENT'];
    let offset = 0;
    for (const r of roles) {
      if (r === role) break;
      if (this.users.length > 0) {
        offset += circumference * (this.countByRole(r) / this.users.length);
      }
    }
    // stroke-dashoffset shifts the start: positive offset = clockwise shift
    return String(circumference - offset);
  }

  getReturnStrokeDasharray(status: string): string {
    const circumference = 2 * Math.PI * 50; // radius = 50
    let count = 0;
    
    switch(status) {
      case 'INITIE':
        count = this.returnsInitie;
        break;
      case 'APPROUVE':
        count = this.returnsApprouve;
        break;
      case 'REJETE':
        count = this.returnsRejete;
        break;
    }
    
    if (this.totalReturns === 0) return '0 314';
    
    const percentage = count / this.totalReturns;
    const dashLength = circumference * percentage;
    const gapLength = circumference - dashLength;
    
    return `${dashLength} ${gapLength}`;
  }
}