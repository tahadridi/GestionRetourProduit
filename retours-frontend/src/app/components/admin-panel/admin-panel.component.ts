import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProductApiService, ProductDTO } from '../../services/product-api.service';
import { UploadService } from '../../services/upload.service';
import { UserService } from '../../services/user.service';
import { User } from '../../models';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
<div class="shell">

  <!-- ═══ SIDEBAR ═══════════════════════════════════════════════════ -->
  <aside class="sidebar" [class.collapsed]="sidebarCollapsed">
    <div class="sb-logo">
      <div class="sb-logo-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#3B82F6"/>
          <path d="M2 17l10 5 10-5" stroke="#3B82F6" stroke-width="2" fill="none"/>
          <path d="M2 12l10 5 10-5" stroke="#60A5FA" stroke-width="2" fill="none"/>
        </svg>
      </div>
      <span class="sb-logo-text" *ngIf="!sidebarCollapsed">AdminPro</span>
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
      <button class="sb-item">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span *ngIf="!sidebarCollapsed">Calendrier</span>
      </button>
      <button class="sb-item">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span *ngIf="!sidebarCollapsed">Messages</span>
        <span class="sb-badge" *ngIf="!sidebarCollapsed">3</span>
      </button>
      <button class="sb-item">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <span *ngIf="!sidebarCollapsed">Rapports</span>
      </button>
      <button class="sb-item">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
        <span *ngIf="!sidebarCollapsed">Paramètres</span>
      </button>
    </nav>

    <div class="sb-user" *ngIf="!sidebarCollapsed">
      <div class="sb-user-av">A</div>
      <div class="sb-user-info">
        <span class="sb-user-name">Admin</span>
        <span class="sb-user-role">Super Admin</span>
      </div>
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
        <button class="tb-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </button>
        <button class="tb-btn notif">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <span class="notif-dot"></span>
        </button>
        <button class="tb-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
        </button>
        <div class="tb-avatar">AD</div>
      </div>
    </header>

    <!-- ═══════════ DASHBOARD TAB ═══════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'dashboard'">

      <!-- Welcome + Stats row -->
      <div class="grid-welcome">
        <!-- Welcome card -->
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
              <circle cx="80" cy="8" r="5" fill="#F59E0B"/>
              <polygon points="78,45 82,45 80,55" fill="#F59E0B" opacity="0.8"/>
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
              <polyline points="0,25 15,18 30,22 45,10 60,14 75,5" fill="none" stroke="#14B8A6" stroke-width="2"/>
              <polyline points="0,25 15,18 30,22 45,10 60,14 75,5 75,30 0,30" fill="#14B8A6" opacity="0.15"/>
            </svg>
          </div>
          <div class="kpi-trend up">+8.2% ce mois</div>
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
          <div class="kpi-trend down">-1.5% ce mois</div>
        </div>
      </div>

      <!-- Revenue forecast card -->
      <div class="card card-revenue">
        <div class="revenue-head">
          <div>
            <h3 class="card-title">Prévisions de revenus</h3>
            <p class="card-sub">Évolution mensuelle sur 3 ans</p>
          </div>
          <div class="year-tabs">
            <button class="yt-btn active">2024</button>
            <button class="yt-btn">2025</button>
            <button class="yt-btn">2026</button>
          </div>
        </div>
        <div class="chart-area">
          <svg viewBox="0 0 700 180" preserveAspectRatio="none" width="100%" height="180">
            <!-- Grid lines -->
            <line x1="0" y1="40" x2="700" y2="40" stroke="#F3F4F6" stroke-width="1"/>
            <line x1="0" y1="80" x2="700" y2="80" stroke="#F3F4F6" stroke-width="1"/>
            <line x1="0" y1="120" x2="700" y2="120" stroke="#F3F4F6" stroke-width="1"/>
            <line x1="0" y1="160" x2="700" y2="160" stroke="#F3F4F6" stroke-width="1"/>
            <!-- Purple line 2024 -->
            <polyline points="0,140 58,110 116,120 175,80 233,95 291,60 350,75 408,50 466,65 525,40 583,55 641,30 700,45" fill="none" stroke="#3B82F6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <polyline points="0,140 58,110 116,120 175,80 233,95 291,60 350,75 408,50 466,65 525,40 583,55 641,30 700,45 700,180 0,180" fill="#3B82F6" opacity="0.07"/>
            <!-- Teal line 2025 -->
            <polyline points="0,155 58,130 116,145 175,115 233,125 291,100 350,110 408,85 466,100 525,80 583,90 641,68 700,78" fill="none" stroke="#14B8A6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <polyline points="0,155 58,130 116,145 175,115 233,125 291,100 350,110 408,85 466,100 525,80 583,90 641,68 700,78 700,180 0,180" fill="#14B8A6" opacity="0.07"/>
            <!-- Pink line 2026 -->
            <polyline points="0,165 58,150 116,158 175,138 233,148 291,128 350,135 408,118 466,128 525,110 583,118 641,98 700,106" fill="none" stroke="#EC4899" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <div class="chart-months">
            <span *ngFor="let m of months">{{ m }}</span>
          </div>
        </div>
        <div class="chart-legend">
          <span class="cl-item purple"><span class="cl-dot"></span> 2024</span>
          <span class="cl-item teal"><span class="cl-dot"></span> 2025</span>
          <span class="cl-item pink"><span class="cl-dot"></span> 2026</span>
        </div>
      </div>

      <!-- Bottom 3 cards -->
      <div class="grid-bottom">
        <!-- Performance -->
        <div class="card card-perf">
          <h3 class="card-title">Performance</h3>
          <p class="card-sub">7 derniers jours</p>
          <div class="perf-center">
            <svg viewBox="0 0 120 120" width="110" height="110">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#F3F4F6" stroke-width="10"/>
              <circle cx="60" cy="60" r="50" fill="none" stroke="#3B82F6" stroke-width="10"
                stroke-dasharray="188 126" stroke-linecap="round" transform="rotate(-90 60 60)"/>
              <circle cx="60" cy="60" r="36" fill="none" stroke="#14B8A6" stroke-width="8"
                stroke-dasharray="140 86" stroke-linecap="round" transform="rotate(-90 60 60)"/>
              <circle cx="60" cy="60" r="22" fill="none" stroke="#EC4899" stroke-width="6"
                stroke-dasharray="90 48" stroke-linecap="round" transform="rotate(-90 60 60)"/>
              <text x="60" y="55" text-anchor="middle" font-size="18" font-weight="700" fill="#1F2937">275</text>
              <text x="60" y="70" text-anchor="middle" font-size="9" fill="#9CA3AF">commandes</text>
            </svg>
          </div>
          <div class="perf-metrics">
            <div class="pm-row">
              <div class="pm-dot purple"></div>
              <span class="pm-label">Nouvelles commandes</span>
              <span class="pm-val">64</span>
            </div>
            <div class="pm-row">
              <div class="pm-dot pink"></div>
              <span class="pm-label">En traitement</span>
              <span class="pm-val">6</span>
            </div>
            <div class="pm-row">
              <div class="pm-dot teal"></div>
              <span class="pm-label">Livrées</span>
              <span class="pm-val">12</span>
            </div>
          </div>
        </div>

        <!-- Customers -->
        <div class="card card-customers">
          <div class="cust-head">
            <div>
              <h3 class="card-title">Utilisateurs</h3>
              <p class="card-sub">7 derniers jours</p>
            </div>
            <span class="trend-badge up">+25.5%</span>
          </div>
          <div class="cust-chart">
            <svg viewBox="0 0 240 80" preserveAspectRatio="none" width="100%" height="80">
              <defs>
                <linearGradient id="custGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#3B82F6" stop-opacity="0.3"/>
                  <stop offset="100%" stop-color="#3B82F6" stop-opacity="0"/>
                </linearGradient>
              </defs>
              <polyline points="0,70 30,55 60,60 90,35 120,45 150,25 180,30 210,15 240,20" fill="none" stroke="#3B82F6" stroke-width="2.5" stroke-linecap="round"/>
              <polyline points="0,70 30,55 60,60 90,35 120,45 150,25 180,30 210,15 240,20 240,80 0,80" fill="url(#custGrad)"/>
            </svg>
          </div>
          <div class="cust-range">01 Avr — 14 Avr</div>
          <div class="cust-stats">
            <div class="cs-item">
              <span class="cs-val">{{ users.length }}</span>
              <span class="cs-label">Total utilisateurs</span>
            </div>
            <div class="cs-divider"></div>
            <div class="cs-item">
              <span class="cs-val">{{ getActiveCount() }}</span>
              <span class="cs-label">Actifs</span>
            </div>
          </div>
        </div>

        <!-- Sales overview -->
        <div class="card card-sales">
          <h3 class="card-title">Vue d'ensemble</h3>
          <p class="card-sub">Répartition des rôles</p>
          <div class="sales-donut">
            <svg viewBox="0 0 160 160" width="140" height="140">
              <circle cx="80" cy="80" r="60" fill="none" stroke="#3B82F6" stroke-width="22" stroke-dasharray="282" stroke-dashoffset="70" transform="rotate(-90 80 80)"/>
              <circle cx="80" cy="80" r="60" fill="none" stroke="#14B8A6" stroke-width="22" stroke-dasharray="282" stroke-dashoffset="212" transform="rotate(30 80 80)"/>
              <circle cx="80" cy="80" r="60" fill="none" stroke="#EC4899" stroke-width="22" stroke-dasharray="282" stroke-dashoffset="240" transform="rotate(130 80 80)"/>
              <circle cx="80" cy="80" r="60" fill="none" stroke="#F59E0B" stroke-width="22" stroke-dasharray="282" stroke-dashoffset="258" transform="rotate(196 80 80)"/>
              <circle cx="80" cy="80" r="44" fill="white"/>
              <text x="80" y="75" text-anchor="middle" font-size="20" font-weight="700" fill="#1F2937">{{ users.length }}</text>
              <text x="80" y="90" text-anchor="middle" font-size="9" fill="#9CA3AF">utilisateurs</text>
            </svg>
          </div>
          <div class="sales-legend">
            <div class="sl-row"><div class="sl-dot" style="background:#3B82F6"></div><span>Admin</span><span class="sl-pct">{{ getAdminPct() }}%</span></div>
            <div class="sl-row"><div class="sl-dot" style="background:#14B8A6"></div><span>Qualité</span><span class="sl-pct">{{ getQualitePct() }}%</span></div>
            <div class="sl-row"><div class="sl-dot" style="background:#EC4899"></div><span>Client</span><span class="sl-pct">{{ getClientPct() }}%</span></div>
          </div>
        </div>
      </div>
    </main>

    <!-- ═══════════ ANALYTICS TAB ════════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'analytics'">
      <div class="page-head">
        <h2>Analytique avancée</h2>
        <p>Vue d'ensemble des performances</p>
      </div>
      <div class="stats-row">
        <div class="stat-card" *ngFor="let s of analyticsStats">
          <div class="sc-icon" [style.background]="s.bg" [style.color]="s.color">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" [innerHTML]="s.icon"></svg>
          </div>
          <div class="sc-body">
            <span class="sc-label">{{ s.label }}</span>
            <span class="sc-val">{{ s.value }}</span>
            <span class="sc-trend" [class.up]="s.up" [class.down]="!s.up">{{ s.trend }}</span>
          </div>
        </div>
      </div>
      <div class="analytics-charts">
        <div class="card chart-big">
          <div class="revenue-head">
            <h3 class="card-title">Évolution mensuelle</h3>
            <select class="chart-select">
              <option>6 derniers mois</option>
              <option>Cette année</option>
            </select>
          </div>
          <div class="chart-area">
            <svg viewBox="0 0 600 150" preserveAspectRatio="none" width="100%" height="150">
              <line x1="0" y1="40" x2="600" y2="40" stroke="#F3F4F6" stroke-width="1"/>
              <line x1="0" y1="80" x2="600" y2="80" stroke="#F3F4F6" stroke-width="1"/>
              <line x1="0" y1="120" x2="600" y2="120" stroke="#F3F4F6" stroke-width="1"/>
              <polyline points="0,130 100,100 200,110 300,70 400,85 500,50 600,65" fill="none" stroke="#3B82F6" stroke-width="2.5"/>
              <polyline points="0,130 100,100 200,110 300,70 400,85 500,50 600,65 600,150 0,150" fill="#3B82F6" opacity="0.07"/>
            </svg>
            <div class="chart-months-sm">
              <span>Jan</span><span>Fév</span><span>Mar</span><span>Avr</span><span>Mai</span><span>Juin</span>
            </div>
          </div>
        </div>
        <div class="card chart-sm">
          <h3 class="card-title">Répartition</h3>
          <div class="donut-wrap">
            <svg viewBox="0 0 100 100" width="110" height="110">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#E5E7EB" stroke-width="12"/>
              <circle cx="50" cy="50" r="42" fill="none" stroke="#3B82F6" stroke-width="12" stroke-dasharray="192 72" transform="rotate(-90 50 50)"/>
              <circle cx="50" cy="50" r="42" fill="none" stroke="#14B8A6" stroke-width="12" stroke-dasharray="84 180" transform="rotate(108 50 50)"/>
            </svg>
          </div>
          <div class="donut-legend">
            <span><span class="dl-dot" style="background:#3B82F6"></span>Produits (73%)</span>
            <span><span class="dl-dot" style="background:#14B8A6"></span>Services (27%)</span>
          </div>
        </div>
      </div>
    </main>

    <!-- ═══════════ USERS TAB ════════════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'users'">
      <div class="page-head">
        <div>
          <h2>Gestion des utilisateurs</h2>
          <p>{{ users.length }} utilisateur(s) enregistré(s)</p>
        </div>
        <button class="btn-primary" (click)="createUser()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nouvel utilisateur
        </button>
      </div>

      <div *ngIf="loading" class="loading-wrap">
        <div class="spinner"></div>
        <p>Chargement...</p>
      </div>

      <div *ngIf="!loading && users.length === 0" class="empty-wrap">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
        <p>Aucun utilisateur trouvé</p>
        <button class="btn-primary" (click)="createUser()">Ajouter le premier utilisateur</button>
      </div>

      <div class="users-grid" *ngIf="!loading && users.length > 0">
        <div class="user-card" *ngFor="let user of users">
          <div class="uc-top">
            <div class="uc-avatar" [class.active]="user.actif">{{ getUserInitials(user.nom) }}</div>
            <span class="role-badge" [ngClass]="getRoleCssClass(user.role)">{{ getRoleDisplayName(user.role) }}</span>
          </div>
          <div class="uc-body">
            <h4 class="uc-name">{{ user.nom }}</h4>
            <p class="uc-email">{{ user.email }}</p>
            <div class="uc-status">
              <div class="status-dot" [class.active]="user.actif"></div>
              {{ user.actif ? 'Actif' : 'Inactif' }}
            </div>
          </div>
          <div class="uc-actions">
            <button class="icon-btn" (click)="editUser(user.id)" title="Modifier">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="icon-btn" (click)="editUser(user.id)" title="Modifier">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="icon-btn danger" (click)="deactivateUser(user.id)" [title]="user.actif ? 'Désactiver' : 'Activer'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </button>
            <button class="icon-btn danger" (click)="deleteUser(user.id)" title="Supprimer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
      
      <!-- User Modal -->
      <div class="modal-overlay" *ngIf="userModalVisible" (click)="cancelUserEdit()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ userModalTitle }}</h3>
            <button class="modal-close" (click)="cancelUserEdit()">×</button>
          </div>
          
          <div class="modal-body" *ngIf="editingUser">
            <div class="form-group">
              <label>Nom complet *</label>
              <input [(ngModel)]="editingUser.nom" placeholder="Jean Dupont" />
            </div>
            
            <div class="form-group">
              <label>Email *</label>
              <input type="email" [(ngModel)]="editingUser.email" placeholder="jean@example.com" />
            </div>
            
            <div class="form-group">
              <label>Rôle *</label>
              <select [(ngModel)]="editingUser.role">
                <option value="ADMIN">Administrateur</option>
                <option value="EMPLOYE_QUALITE">Employé Qualité</option>
                <option value="CLIENT">Client</option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="editingUser.actif" />
                <span>Compte actif</span>
              </label>
            </div>
          </div>
          
          <div class="modal-footer">
            <button class="btn-secondary" (click)="cancelUserEdit()">Annuler</button>
            <button class="btn-primary" (click)="saveUser()">
              {{ editingUser?.id === 0 ? 'Créer' : 'Enregistrer' }}
            </button>
          </div>
        </div>
      </div>
    </main>

    <!-- ═══════════ PRODUCTS TAB ════════════════════════════════════ -->
    <main class="content" *ngIf="activeTab === 'products'">
      <div class="page-head">
        <div>
          <h2>Catalogue produits</h2>
          <p>{{ products.length }} produit(s) dans le catalogue</p>
        </div>
        <div style="display:flex;gap:10px">
          <a routerLink="/products" class="btn-ghost">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            Voir le catalogue
          </a>
          <button class="btn-primary" (click)="openProductForm()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Nouveau produit
          </button>
        </div>
      </div>

      <!-- Product form -->
      <div *ngIf="productFormVisible" class="product-form-card">
        <div class="pf-head">
          <h4>{{ editingProductId ? 'Modifier le produit' : 'Créer un produit' }}</h4>
          <button class="icon-btn" (click)="closeProductForm()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="pf-grid">
          <div class="field"><label>Code *</label><input [(ngModel)]="productForm.code" placeholder="PRD-2026-000123"/></div>
          <div class="field"><label>Nom *</label><input [(ngModel)]="productForm.nom" placeholder="Nom du produit"/></div>
          <div class="field full"><label>Description</label><textarea [(ngModel)]="productForm.description" rows="3" placeholder="Description…"></textarea></div>
          <div class="field"><label>Prix (€)</label><input type="number" step="0.01" [(ngModel)]="productForm.prix"/></div>
          <div class="field"><label>Stock initial</label><input type="number" min="0" [(ngModel)]="productForm.stockActuel"/></div>
          <div class="field full">
            <label>Image produit</label>
            <div class="file-drop" (click)="productFileInput.click()">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              <span>{{ selectedProductFile ? selectedProductFile.name : 'Cliquez pour ajouter une image' }}</span>
              <input #productFileInput type="file" accept="image/*" style="display:none" (change)="onProductFileSelected($event)"/>
            </div>
          </div>
        </div>
        <div class="pf-actions">
          <button class="btn-primary" (click)="saveProduct()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            {{ editingProductId ? 'Mettre à jour' : 'Créer le produit' }}
          </button>
          <button class="btn-ghost" (click)="resetProductForm()">Réinitialiser</button>
        </div>
        <div *ngIf="productMessage" class="form-msg">{{ productMessage }}</div>
      </div>

      <div *ngIf="loading" class="loading-wrap">
        <div class="spinner"></div>
        <p>Chargement...</p>
      </div>

      <div *ngIf="!loading && products.length === 0 && !productFormVisible" class="empty-wrap">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
        <p>Aucun produit dans le catalogue</p>
        <button class="btn-primary" (click)="openProductForm()">Créer le premier produit</button>
      </div>

      <div class="products-grid" *ngIf="!loading && products.length > 0">
        <div class="product-card" *ngFor="let p of products">
          <div class="pc-badges">
            <span class="pc-badge code">{{ p.code }}</span>
            <span class="pc-badge sale" *ngIf="p.stockActuel <= 5 && p.stockActuel > 0">-20%</span>
            <span class="pc-badge out" *ngIf="p.stockActuel === 0">Épuisé</span>
          </div>
          <div class="pc-img" [style.background]="getProductGradient(p)">
            <span class="pc-initial">{{ p.nom.charAt(0) }}</span>
          </div>
          <div class="pc-body">
            <div class="pc-price-row">
              <span class="pc-price">{{ p.prix | number:'1.2-2' }} €</span>
              <span class="pc-old-price" *ngIf="p.stockActuel <= 5 && p.stockActuel > 0">{{ (p.prix * 1.2) | number:'1.2-2' }} €</span>
            </div>
            <h4 class="pc-name">{{ p.nom }}</h4>
            <div class="pc-stars">★★★★★ <span>({{ getRandomReviews(p.id) }})</span></div>
            <p class="pc-desc">{{ p.description || 'Aucune description' }}</p>
            <div class="pc-stock" [class.low]="p.stockActuel < 10">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
              {{ p.stockActuel }} unités
            </div>
            <div class="pc-actions">
              <button class="pca-edit" (click)="editProduct(p.id)">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Modifier
              </button>
              <button class="pca-del" (click)="deleteProduct(p.id)">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

    * { margin: 0; padding: 0; box-sizing: border-box; }
    :host {
      display: block;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background: #F8F9FC;
      min-height: 100vh;
    }

    /* ── Shell ──────────────────────────────────────────────────── */
    .shell { display: flex; min-height: 100vh; }

    /* ── Sidebar ────────────────────────────────────────────────── */
    .sidebar {
      width: 240px;
      min-width: 240px;
      background: #fff;
      border-right: 1px solid #F0F1F4;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      transition: width 0.2s, min-width 0.2s;
      z-index: 100;
    }
    .sidebar.collapsed { width: 60px; min-width: 60px; }

    .sb-logo {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 1.1rem 1rem;
      border-bottom: 1px solid #F0F1F4;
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
      color: #1E1F26;
      letter-spacing: -0.3px;
      white-space: nowrap;
    }
    .sb-collapse-btn {
      margin-left: auto;
      background: #F5F6FA;
      border: none;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #9CA3AF;
      transition: 0.15s;
    }
    .sb-collapse-btn:hover { background: #EEEEF5; color: #3B82F6; }

    .sb-search {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0.75rem 0.75rem 0.25rem;
      background: #F5F6FA;
      border-radius: 10px;
      padding: 0.5rem 0.75rem;
      color: #9CA3AF;
    }
    .sb-search input {
      background: none;
      border: none;
      outline: none;
      font-size: 12.5px;
      font-family: inherit;
      color: #374151;
      width: 100%;
    }
    .sb-search input::placeholder { color: #B0B4C0; }

    .sb-nav { flex: 1; padding: 0.5rem 0.6rem; overflow-y: auto; }
    .sb-section-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.8px;
      color: #B0B4C0;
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
      color: #5E6270;
      background: none;
      border: none;
      cursor: pointer;
      text-align: left;
      transition: 0.15s;
      position: relative;
      white-space: nowrap;
      overflow: hidden;
    }
    .sb-item svg { flex-shrink: 0; }
    .sb-item:hover { background: #F5F6FA; color: #1E1F26; }
    .sb-item.active {
      background: #EFF6FF;
      color: #3B82F6;
      font-weight: 600;
    }
    .sb-item.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 20%;
      height: 60%;
      width: 3px;
      background: #3B82F6;
      border-radius: 0 3px 3px 0;
    }
    .sb-badge {
      margin-left: auto;
      background: #3B82F6;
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
      border-top: 1px solid #F0F1F4;
    }
    .sb-user-av {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: linear-gradient(135deg, #3B82F6, #60A5FA);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .sb-user-info { display: flex; flex-direction: column; gap: 1px; }
    .sb-user-name { font-size: 13px; font-weight: 600; color: #1E1F26; }
    .sb-user-role { font-size: 11px; color: #9CA3AF; }

    /* ── Main wrap ──────────────────────────────────────────────── */
    .main-wrap { flex: 1; display: flex; flex-direction: column; min-width: 0; }

    /* ── Topbar ─────────────────────────────────────────────────── */
    .topbar {
      background: white;
      border-bottom: 1px solid #F0F1F4;
      padding: 0.75rem 1.75rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 50;
    }
    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
    }
    .bc-root { color: #9CA3AF; }
    .bc-current { color: #1E1F26; font-weight: 600; }
    .topbar-right { display: flex; align-items: center; gap: 6px; }
    .tb-btn {
      width: 36px;
      height: 36px;
      background: #F5F6FA;
      border: none;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #5E6270;
      transition: 0.15s;
      position: relative;
    }
    .tb-btn:hover { background: #EEEEF5; color: #3B82F6; }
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
    .tb-avatar {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #3B82F6, #60A5FA);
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

    /* ── Content ────────────────────────────────────────────────── */
    .content { padding: 1.75rem; flex: 1; }

    /* ── Page head ──────────────────────────────────────────────── */
    .page-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      gap: 1rem;
    }
    .page-head h2 {
      font-size: 20px;
      font-weight: 700;
      color: #1E1F26;
      letter-spacing: -0.3px;
      margin: 0 0 4px;
    }
    .page-head p { font-size: 13px; color: #9CA3AF; margin: 0; }

    /* ── Card base ──────────────────────────────────────────────── */
    .card {
      background: white;
      border-radius: 16px;
      border: 1px solid #F0F1F4;
      padding: 1.5rem;
      box-shadow: 0 1px 4px rgba(0,0,0,0.04);
    }
    .card-title { font-size: 15px; font-weight: 700; color: #1E1F26; margin: 0 0 4px; }
    .card-sub { font-size: 12.5px; color: #9CA3AF; margin: 0; }

    /* ── Dashboard: Welcome row ─────────────────────────────────── */
    .grid-welcome {
      display: grid;
      grid-template-columns: 1fr 200px 200px;
      gap: 16px;
      margin-bottom: 16px;
    }
    .card-welcome {
      background: linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%);
      border: none;
      display: flex;
      justify-content: space-between;
      align-items: center;
      overflow: hidden;
      position: relative;
    }
    .card-welcome::before {
      content: '';
      position: absolute;
      top: -40px;
      right: 120px;
      width: 140px;
      height: 140px;
      background: rgba(255,255,255,0.05);
      border-radius: 50%;
    }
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
    .kpi-label { font-size: 12.5px; color: #9CA3AF; font-weight: 500; }
    .kpi-icon {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .kpi-icon.teal { background: #CCFBF1; color: #14B8A6; }
    .kpi-icon.pink { background: #FCE7F3; color: #EC4899; }
    .kpi-value { font-size: 28px; font-weight: 700; color: #1E1F26; line-height: 1; }
    .kpi-trend { font-size: 12px; font-weight: 600; }
    .kpi-trend.up { color: #22C55E; }
    .kpi-trend.down { color: #EF4444; }
    .kpi-spark svg { display: block; }
    .kpi-bars { display: flex; gap: 3px; align-items: flex-end; height: 32px; }
    .bar-mini { width: 8px; background: #FCE7F3; border-radius: 3px 3px 0 0; }

    /* ── Dashboard: Revenue card ────────────────────────────────── */
    .card-revenue { margin-bottom: 16px; }
    .revenue-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }
    .year-tabs { display: flex; gap: 4px; }
    .yt-btn {
      padding: 0.3rem 0.75rem;
      border-radius: 8px;
      font-size: 12.5px;
      font-weight: 600;
      border: none;
      background: #F5F6FA;
      color: #9CA3AF;
      cursor: pointer;
      transition: 0.15s;
    }
    .yt-btn.active { background: #3B82F6; color: white; }
    .chart-area { position: relative; }
    .chart-months {
      display: flex;
      justify-content: space-between;
      padding: 6px 4px 0;
      font-size: 11px;
      color: #B0B4C0;
    }
    .chart-months-sm {
      display: flex;
      justify-content: space-between;
      padding: 6px 4px 0;
      font-size: 11px;
      color: #B0B4C0;
    }
    .chart-legend {
      display: flex;
      gap: 1.25rem;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #F5F6FA;
    }
    .cl-item { display: flex; align-items: center; gap: 7px; font-size: 12.5px; color: #5E6270; font-weight: 500; }
    .cl-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
    .cl-item.purple .cl-dot { background: #3B82F6; }
    .cl-item.teal .cl-dot { background: #14B8A6; }
    .cl-item.pink .cl-dot { background: #EC4899; }

    /* ── Dashboard: Bottom 3 ────────────────────────────────────── */
    .grid-bottom {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 16px;
    }
    .card-perf { display: flex; flex-direction: column; align-items: center; }
    .perf-center { margin: 1rem 0; }
    .perf-metrics { width: 100%; display: flex; flex-direction: column; gap: 10px; }
    .pm-row { display: flex; align-items: center; gap: 10px; }
    .pm-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .pm-dot.purple { background: #3B82F6; }
    .pm-dot.pink { background: #EC4899; }
    .pm-dot.teal { background: #14B8A6; }
    .pm-label { font-size: 12.5px; color: #5E6270; flex: 1; }
    .pm-val { font-size: 14px; font-weight: 700; color: #1E1F26; }

    .card-customers { display: flex; flex-direction: column; }
    .cust-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
    .trend-badge { font-size: 11.5px; font-weight: 700; padding: 3px 8px; border-radius: 6px; }
    .trend-badge.up { background: #DCFCE7; color: #16A34A; }
    .trend-badge.down { background: #FEE2E2; color: #DC2626; }
    .cust-chart { margin-bottom: 8px; }
    .cust-range { font-size: 11px; color: #B0B4C0; margin-bottom: 1rem; }
    .cust-stats { display: flex; align-items: center; gap: 1rem; }
    .cs-item { display: flex; flex-direction: column; gap: 2px; }
    .cs-val { font-size: 18px; font-weight: 700; color: #1E1F26; }
    .cs-label { font-size: 11.5px; color: #9CA3AF; }
    .cs-divider { width: 1px; height: 30px; background: #F0F1F4; }

    .card-sales { display: flex; flex-direction: column; align-items: center; }
    .sales-donut { margin: 1rem 0 0.5rem; }
    .sales-legend { width: 100%; display: flex; flex-direction: column; gap: 8px; margin-top: 0.5rem; }
    .sl-row { display: flex; align-items: center; gap: 9px; font-size: 12.5px; color: #5E6270; }
    .sl-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .sl-pct { margin-left: auto; font-weight: 700; color: #1E1F26; font-size: 13px; }

    /* ── Analytics tab ──────────────────────────────────────────── */
    .stats-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
      margin-bottom: 16px;
    }
    .stat-card {
      background: white;
      border-radius: 16px;
      border: 1px solid #F0F1F4;
      padding: 1.25rem;
      display: flex;
      gap: 1rem;
      align-items: center;
      box-shadow: 0 1px 4px rgba(0,0,0,0.04);
    }
    .sc-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .sc-body { display: flex; flex-direction: column; gap: 3px; }
    .sc-label { font-size: 12px; color: #9CA3AF; }
    .sc-val { font-size: 20px; font-weight: 700; color: #1E1F26; }
    .sc-trend { font-size: 11.5px; font-weight: 600; }
    .sc-trend.up { color: #22C55E; }
    .sc-trend.down { color: #EF4444; }
    .analytics-charts { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
    .chart-big { }
    .chart-sm { display: flex; flex-direction: column; }
    .chart-select {
      background: #F5F6FA;
      border: 1px solid #E8E9EF;
      border-radius: 8px;
      padding: 0.3rem 0.7rem;
      font-size: 12px;
      font-family: inherit;
      color: #5E6270;
      cursor: pointer;
    }
    .donut-wrap { display: flex; justify-content: center; margin: 1rem 0; }
    .donut-legend { display: flex; flex-direction: column; gap: 8px; }
    .donut-legend span { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: #5E6270; }
    .dl-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; flex-shrink: 0; }

    /* ── Users grid ─────────────────────────────────────────────── */
    .users-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 14px;
    }
    .user-card {
      background: white;
      border-radius: 16px;
      border: 1px solid #F0F1F4;
      padding: 1.25rem;
      box-shadow: 0 1px 4px rgba(0,0,0,0.04);
      transition: 0.2s;
    }
    .user-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.08); border-color: #E0E1E8; }
    .uc-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
    .uc-avatar {
      width: 50px;
      height: 50px;
      background: #E8E9F0;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 700;
      color: #5E6270;
    }
    .uc-avatar.active {
      background: linear-gradient(135deg, #3B82F6, #60A5FA);
      color: white;
    }
    .role-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 20px;
    }
    .role-badge.admin { background: #EFF6FF; color: #2563EB; }
    .role-badge.employe_qualite { background: #CCFBF1; color: #0F766E; }
    .role-badge.client { background: #FCE7F3; color: #BE185D; }
    .uc-name { font-size: 15px; font-weight: 700; color: #1E1F26; margin: 0 0 4px; }
    .uc-email { font-size: 12.5px; color: #9CA3AF; margin: 0 0 10px; }
    .uc-status { display: flex; align-items: center; gap: 7px; font-size: 12.5px; color: #9CA3AF; }
    .status-dot { width: 8px; height: 8px; border-radius: 50%; background: #D1D5DB; }
    .status-dot.active { background: #22C55E; box-shadow: 0 0 5px #22C55E; }
    .uc-actions {
      display: flex;
      justify-content: flex-end;
      gap: 6px;
      padding-top: 0.75rem;
      margin-top: 0.75rem;
      border-top: 1px solid #F5F6FA;
    }

    /* ── Products grid ──────────────────────────────────────────── */
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 16px;
      margin-top: 1rem;
    }
    .product-card {
      background: white;
      border-radius: 16px;
      border: 1px solid #F0F1F4;
      overflow: hidden;
      box-shadow: 0 1px 4px rgba(0,0,0,0.04);
      transition: 0.2s;
      position: relative;
    }
    .product-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); }
    .pc-badges { position: absolute; top: 10px; left: 10px; display: flex; gap: 5px; z-index: 2; flex-wrap: wrap; }
    .pc-badge { font-size: 10.5px; font-weight: 700; padding: 3px 8px; border-radius: 6px; letter-spacing: 0.3px; }
    .pc-badge.code { background: #3B82F6; color: white; }
    .pc-badge.sale { background: #EF4444; color: white; }
    .pc-badge.out { background: #6B7280; color: white; }
    .pc-img {
      width: 100%;
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .pc-initial { font-size: 60px; font-weight: 700; color: white; text-shadow: 0 2px 6px rgba(0,0,0,0.15); }
    .pc-body { padding: 1.25rem; }
    .pc-price-row { display: flex; align-items: baseline; gap: 8px; margin-bottom: 6px; }
    .pc-price { font-size: 20px; font-weight: 700; color: #1E1F26; }
    .pc-old-price { font-size: 13px; color: #B0B4C0; text-decoration: line-through; }
    .pc-name { font-size: 14.5px; font-weight: 700; color: #1E1F26; margin: 0 0 6px; }
    .pc-stars { font-size: 12px; color: #F59E0B; margin-bottom: 8px; letter-spacing: 2px; }
    .pc-stars span { color: #B0B4C0; font-size: 11px; letter-spacing: 0; }
    .pc-desc { font-size: 12.5px; color: #9CA3AF; line-height: 1.5; margin-bottom: 10px;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .pc-stock {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: #F0FDF4;
      color: #16A34A;
      font-size: 12px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 6px;
      margin-bottom: 12px;
    }
    .pc-stock.low { background: #FEF2F2; color: #DC2626; }
    .pc-actions { display: flex; gap: 8px; padding-top: 12px; border-top: 1px solid #F5F6FA; }
    .pca-edit, .pca-del {
      flex: 1;
      padding: 0.6rem;
      border-radius: 10px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      transition: 0.15s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border: none;
    }
    .pca-edit { background: #3B82F6; color: white; }
    .pca-edit:hover { background: #2563EB; }
    .pca-del { background: #FEF2F2; color: #EF4444; border: 1px solid #FEE2E2; }
    .pca-del:hover { background: #EF4444; color: white; }

    /* ── Product form ───────────────────────────────────────────── */
    .product-form-card {
      background: #FAFBFF;
      border: 1px solid #E8E9F4;
      border-radius: 16px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }
    .pf-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.25rem;
    }
    .pf-head h4 { font-size: 15px; font-weight: 700; color: #1E1F26; }
    .pf-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field.full { grid-column: 1 / -1; }
    .field label { font-size: 12.5px; font-weight: 600; color: #374151; }
    .field input, .field textarea {
      padding: 0.6rem 0.85rem;
      border: 1.5px solid #E8E9EF;
      border-radius: 10px;
      font-size: 13.5px;
      font-family: inherit;
      color: #1E1F26;
      background: white;
      outline: none;
      transition: 0.15s;
    }
    .field input:focus, .field textarea:focus {
      border-color: #3B82F6;
      box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
    }
    .field textarea { resize: vertical; }
    .file-drop {
      display: flex;
      align-items: center;
      gap: 10px;
      border: 2px dashed #C7D2FE;
      border-radius: 12px;
      padding: 1rem 1.25rem;
      background: #EFF6FF;
      color: #3B82F6;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: 0.15s;
    }
    .file-drop:hover { border-color: #3B82F6; background: #DBEAFE; }
    .pf-actions { display: flex; gap: 10px; margin-top: 1.25rem; }
    .form-msg {
      margin-top: 0.85rem;
      background: #EFF6FF;
      color: #2563EB;
      border-radius: 10px;
      padding: 0.6rem 1rem;
      font-size: 13px;
      font-weight: 600;
    }

    /* ── Buttons ────────────────────────────────────────────────── */
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: #3B82F6;
      color: white;
      border: none;
      padding: 0.65rem 1.25rem;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      transition: 0.15s;
      white-space: nowrap;
    }
    .btn-primary:hover { background: #2563EB; transform: translateY(-1px); box-shadow: 0 4px 14px rgba(99,102,241,0.3); }
    .btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: white;
      color: #5E6270;
      border: 1.5px solid #E0E1E8;
      padding: 0.6rem 1.1rem;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      transition: 0.15s;
      text-decoration: none;
    }
    .btn-ghost:hover { background: #F5F6FA; border-color: #C9CAD4; }
    .icon-btn {
      width: 32px;
      height: 32px;
      background: #F5F6FA;
      border: none;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #5E6270;
      transition: 0.15s;
    }
    .icon-btn:hover { background: #EFF6FF; color: #3B82F6; }
    .icon-btn.danger:hover { background: #FEF2F2; color: #EF4444; }

    /* ── Modal Styles ───────────────────────────────────────────── */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.2s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal-card {
      background: white;
      border-radius: 16px;
      width: 90%;
      max-width: 500px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.3s ease;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .modal-header {
      padding: 1.5rem;
      border-bottom: 1px solid #E5E7EB;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .modal-header h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #111827;
      margin: 0;
    }

    .modal-close {
      background: none;
      border: none;
      font-size: 1.75rem;
      color: #6B7280;
      cursor: pointer;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      line-height: 1;
      transition: all 0.2s;
    }

    .modal-close:hover {
      background: #F3F4F6;
      color: #111827;
    }

    .modal-body {
      padding: 1.5rem;
      max-height: 60vh;
      overflow-y: auto;
    }

    .form-group {
      margin-bottom: 1.25rem;
    }

    .form-group:last-child {
      margin-bottom: 0;
    }

    .form-group label {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.5rem;
    }

    .form-group input,
    .form-group select {
      width: 100%;
      padding: 0.75rem;
      border: 1.5px solid #D1D5DB;
      border-radius: 10px;
      font-size: 0.875rem;
      font-family: 'Plus Jakarta Sans', sans-serif;
      transition: all 0.2s;
      background: white;
    }

    .form-group input:focus,
    .form-group select:focus {
      outline: none;
      border-color: #3B82F6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      cursor: pointer;
      font-size: 0.875rem;
      color: #374151;
      font-weight: 500;
    }

    .checkbox-label input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
      accent-color: #3B82F6;
    }

    .modal-footer {
      padding: 1.5rem;
      border-top: 1px solid #E5E7EB;
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      background: #F9FAFB;
      border-radius: 0 0 16px 16px;
    }

    .btn-secondary {
      padding: 0.625rem 1.25rem;
      border: 1.5px solid #D1D5DB;
      background: white;
      color: #374151;
      border-radius: 10px;
      font-weight: 600;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.2s;
      font-family: 'Plus Jakarta Sans', sans-serif;
    }

    .btn-secondary:hover {
      background: #F9FAFB;
      border-color: #9CA3AF;
    }

    /* ── Loading / Empty ────────────────────────────────────────── */
    .loading-wrap, .empty-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 3rem;
      gap: 1rem;
      color: #D1D5DB;
      text-align: center;
    }
    .empty-wrap p { font-size: 14px; color: #9CA3AF; }
    .spinner {
      width: 36px;
      height: 36px;
      border: 3px solid #E8E9EF;
      border-top-color: #3B82F6;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ── Responsive ─────────────────────────────────────────────── */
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
      .stats-row { grid-template-columns: 1fr 1fr; }
      .users-grid, .products-grid { grid-template-columns: 1fr; }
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
  productFormVisible = false;
  editingProductId: number | null = null;
  productMessage = '';
  productForm: ProductDTO = this.emptyProductForm();
  selectedProductFile: File | null = null;
  
  // User modal properties
  userModalVisible = false;
  userModalTitle = '';
  editingUser: User | null = null;

  @ViewChild('productFileInput') productFileInput!: ElementRef<HTMLInputElement>;

  months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

  analyticsStats = [
    { label: 'Retours traités', value: '1,284', trend: '+12.5% ce mois', up: true, bg: '#EFF6FF', color: '#3B82F6', icon: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/>' },
    { label: 'Temps moyen', value: '1.8j', trend: '-0.4j ce mois', up: true, bg: '#CCFBF1', color: '#14B8A6', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' },
    { label: "Taux d'approbation", value: '94.7%', trend: '+5.2% ce mois', up: true, bg: '#FCE7F3', color: '#EC4899', icon: '<polyline points="20 6 9 17 4 12"/>' },
    { label: 'Utilisateurs actifs', value: '0', trend: 'Stable', up: true, bg: '#FEF3C7', color: '#D97706', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>' },
  ];

  get tabLabel(): string {
    const map: Record<string, string> = {
      dashboard: 'Dashboard', analytics: 'Analytique',
      users: 'Utilisateurs', products: 'Produits'
    };
    return map[this.activeTab] ?? 'Dashboard';
  }

  constructor(
    private productService: ProductApiService,
    private uploadService: UploadService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadProducts();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getAll().subscribe({
      next: users => { this.users = users; this.loading = false; this.updateAnalytics(); },
      error: () => { this.users = []; this.loading = false; }
    });
  }

  loadProducts(): void {
    this.loading = true;
    this.productService.getAll().subscribe({
      next: p => { this.products = p; this.loading = false; },
      error: () => { this.products = []; this.loading = false; }
    });
  }

  updateAnalytics(): void {
    this.analyticsStats[3].value = String(this.getActiveCount());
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
    this.editingUser = {
      id: 0,
      nom: '',
      email: '',
      role: 'CLIENT',
      actif: true,
      dateCreation: new Date().toISOString()
    };
    this.userModalVisible = true;
    this.userModalTitle = 'Nouvel Utilisateur';
  }

  editUser(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (user) {
      this.editingUser = { ...user };
      this.userModalVisible = true;
      this.userModalTitle = 'Modifier l\'utilisateur';
    }
  }

  saveUser(): void {
    if (!this.editingUser) return;
    
    // Validation
    if (!this.editingUser.nom || !this.editingUser.email || !this.editingUser.role) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (this.editingUser.id === 0) {
      // Create new user
      this.userService.create(this.editingUser).subscribe({
        next: (user) => {
          this.users.push(user);
          this.userModalVisible = false;
          this.editingUser = null;
          this.updateAnalytics();
        },
        error: (err) => {
          console.error('Error creating user:', err);
          alert('Erreur lors de la création de l\'utilisateur');
        }
      });
    } else {
      // Update existing user
      this.userService.update(this.editingUser.id, this.editingUser).subscribe({
        next: (updated) => {
          const index = this.users.findIndex(u => u.id === this.editingUser!.id);
          if (index !== -1) {
            this.users[index] = updated;
          }
          this.userModalVisible = false;
          this.editingUser = null;
        },
        error: (err) => {
          console.error('Error updating user:', err);
          alert('Erreur lors de la modification de l\'utilisateur');
        }
      });
    }
  }

  cancelUserEdit(): void {
    this.userModalVisible = false;
    this.editingUser = null;
  }

  deleteUser(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (user && confirm(`Êtes-vous sûr de vouloir supprimer ${user.nom}? Cette action est irréversible.`)) {
      this.userService.delete(userId).subscribe({
        next: () => {
          this.users = this.users.filter(u => u.id !== userId);
          this.updateAnalytics();
        },
        error: (err) => {
          console.error('Error deleting user:', err);
          alert('Erreur lors de la suppression de l\'utilisateur');
        }
      });
    }
  }

  deactivateUser(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (user && confirm(`${user.actif ? 'Désactiver' : 'Activer'} cet utilisateur?`)) {
      this.userService.deactivate(userId).subscribe({
        next: () => { user.actif = !user.actif; this.updateAnalytics(); },
        error: () => alert("Erreur statut")
      });
    }
  }

  openProductForm(): void {
    this.productFormVisible = true;
    this.productMessage = '';
    this.selectedProductFile = null;
    if (!this.editingProductId) this.productForm = this.emptyProductForm();
  }

  closeProductForm(): void { this.productFormVisible = false; }

  resetProductForm(): void {
    this.editingProductId = null;
    this.productForm = this.emptyProductForm();
    this.productMessage = '';
    this.selectedProductFile = null;
  }

  onProductFileSelected(event: any): void {
    const f = event.target.files?.[0];
    if (f) this.selectedProductFile = f;
  }

  saveProduct(): void {
    if (!this.productForm.code || !this.productForm.nom) {
      this.productMessage = 'Le code et le nom sont obligatoires.';
      return;
    }
    const payload = { ...this.productForm, prix: Number(this.productForm.prix), stockActuel: Number(this.productForm.stockActuel) };
    const req = this.editingProductId
      ? this.productService.update(this.editingProductId, payload)
      : this.productService.create(payload);
    req.subscribe({
      next: () => { this.resetProductForm(); this.productFormVisible = false; this.loadProducts(); },
      error: () => { this.productMessage = "Impossible d'enregistrer."; }
    });
  }

  editProduct(id: number): void {
    const p = this.products.find(x => x.id === id);
    if (p) {
      this.editingProductId = id;
      this.productForm = { id: p.id, code: p.code, nom: p.nom, description: p.description || '', prix: p.prix, stockActuel: p.stockActuel, imageUrl: p.imageUrl || '' };
      this.productFormVisible = true;
    }
  }

  deleteProduct(id: number): void {
    if (confirm("Supprimer ce produit?")) {
      this.productService.delete(id).subscribe({ next: () => this.loadProducts(), error: () => alert("Impossible de supprimer.") });
    }
  }

  getUserInitials(n: string): string {
    return n.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  getRoleDisplayName(role: string): string {
    return ({ ADMIN: 'Admin', EMPLOYE_QUALITE: 'Qualité', CLIENT: 'Client' } as any)[role] ?? role;
  }

  getRoleCssClass(role: string): string {
    return role.toLowerCase();
  }

  getProductGradient(p: any): string {
    const g = [
      'linear-gradient(135deg,#667eea,#764ba2)',
      'linear-gradient(135deg,#f093fb,#f5576c)',
      'linear-gradient(135deg,#4facfe,#00f2fe)',
      'linear-gradient(135deg,#43e97b,#38f9d7)',
      'linear-gradient(135deg,#fa709a,#fee140)'
    ];
    return g[p.id % g.length];
  }

  private reviewCache: Record<number, number> = {};
  getRandomReviews(id: number): number {
    if (!this.reviewCache[id]) this.reviewCache[id] = Math.floor(Math.random() * 50) + 10;
    return this.reviewCache[id];
  }

  private emptyProductForm(): ProductDTO {
    return { code: '', nom: '', description: '', prix: 0, stockActuel: 0, imageUrl: '' };
  }
}