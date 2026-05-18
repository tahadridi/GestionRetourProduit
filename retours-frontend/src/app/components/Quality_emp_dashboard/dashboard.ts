import { Component, OnInit, NgZone, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { CalendarEventService } from '../../services/calendar-event.service';
import { ProductApiService, ProductDTO } from '../../services/product-api.service';
import { ReclamationService, ReclamationDTO } from '../../services/reclamation.service';

// ── DTOs ──────────────────────────────────────────────────────────────────────
interface ProductReturnDTO {
  id: number;
  numeroRetour: string;
  productId: number;
  productNom: string;
  productCode: string;
  clientId: number;
  clientNom: string;
  raison: string;
  etatTraitement: 'INITIE' | 'EN_ATTENTE_QUALITE' | 'APPROUVE' | 'REJETE' | 'TRAITE';
  product?: { imageUrl?: string };
  imageUrl?: string;
  productImageUrl?: string;
  imageRetourUrl?: string;
  dateCreation: string;
  dateDernierTraitement?: string;
}

interface NonConformityDTO {
  id: number;
  retourId: number;
  description: string;
  gravite: 'BASSE' | 'MOYENNE' | 'HAUTE' | 'CRITIQUE';
  messageClient: string;
  dateCreation: string;
}

type ActiveView = 'home' | 'returns' | 'detail' | 'calendar' | 'reclamations' | 'reclamation-detail';

@Component({
  selector: 'app-returns-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="app-shell">

  <!-- ── Sidebar ─────────────────────────────────────────────────────── -->
  <aside class="sidebar">
    <div class="sidebar-brand">
      <span class="brand-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
      </span>
      <span class="brand-name">Quality Dashboard</span>
    </div>

    <nav class="sidebar-nav">
      <button class="nav-item" [class.active]="view === 'home'" (click)="view = 'home'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        Dashboard
      </button>
      <button class="nav-item" [class.active]="view === 'returns' || view === 'detail'" (click)="goToReturns()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
        Retours
        <span class="nav-badge" *ngIf="pendingCount > 0">{{ pendingCount }}</span>
      </button>
      <button class="nav-item" [class.active]="view === 'calendar'" (click)="goToCalendar()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        Calendrier
      </button>
      <button class="nav-item" [class.active]="view === 'reclamations'" (click)="goToReclamations()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        Réclamations
        <span class="nav-badge" *ngIf="reclamationsCount > 0">{{ reclamationsCount }}</span>
      </button>
    </nav>

    <div class="sidebar-footer">
      <div class="user-chip" *ngIf="currentUser">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-info">
          <span class="user-name">{{ currentUser.nom }}</span>
          <span class="user-role">Qualité</span>
        </div>
      </div>
      <button class="logout-btn" (click)="logout()">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Déconnexion
      </button>
    </div>
  </aside>

  <!-- ── Main ────────────────────────────────────────────────────────── -->
  <main class="main">

    <!-- ═══ HOME ══════════════════════════════════════════════════════ -->
    <div *ngIf="view === 'home'" class="page-home">
      <header class="page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p class="page-sub">Bienvenue{{ currentUser ? ', ' + currentUser.nom : '' }} — Vue d'ensemble qualité</p>
        </div>
        
      </header>

      <!-- KPI Cards -->
      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-blue">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
          </div>
          <div class="kpi-body">
            <span class="kpi-value">{{ returns.length }}</span>
            <span class="kpi-label">Total retours</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-orange">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="kpi-body">
            <span class="kpi-value kpi-warn">{{ pendingCount }}</span>
            <span class="kpi-label">En attente</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div class="kpi-body">
            <span class="kpi-value kpi-ok">{{ approvedCount }}</span>
            <span class="kpi-label">Approuvés</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon-red">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          </div>
          <div class="kpi-body">
            <span class="kpi-value kpi-danger">{{ rejectedCount }}</span>
            <span class="kpi-label">Rejetés</span>
          </div>
        </div>
        <div class="kpi-card" style="cursor:pointer" (click)="goToReclamations()">
          <div class="kpi-icon kpi-icon-orange">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div class="kpi-body">
            <span class="kpi-value kpi-warn">{{ reclamationsCount }}</span>
            <span class="kpi-label">Réclamations</span>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions">
        <button class="action-card accent" (click)="goToReturns()">
          <div class="action-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          </div>
          <div class="action-text">
            <strong>Gérer les retours</strong>
            <span>{{ pendingCount }} retour(s) en attente de traitement</span>
          </div>
          <svg class="action-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
        <button class="action-card" (click)="setFilter('EN_ATTENTE_QUALITE'); goToReturns()">
          <div class="action-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="action-text">
            <strong>Retours en attente qualité</strong>
            <span>Traiter les retours assignés à la qualité</span>
          </div>
          <svg class="action-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>

      <!-- Top products widgets -->
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:12px">
        <div style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;padding:14px 14px 8px;box-shadow:0 1px 2px rgba(0,0,0,0.04)" *ngIf="topPurchasedProducts.length > 0">
          <h4 style="margin:0 0 10px 0">Top produits achetés</h4>
          <div *ngFor="let t of topPurchasedProducts" style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #F3F4F6">
            <div style="width:40px;height:40px;background:#EFF6FF;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0">
              <img *ngIf="t.imageUrl; else qualityPurchasedFallback" [src]="t.imageUrl" [alt]="t.productName" style="width:100%;height:100%;object-fit:cover;display:block" />
              <ng-template #qualityPurchasedFallback>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1E3A8A" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
              </ng-template>
            </div>
            <div style="flex:1"><div style="font-weight:600">{{ t.productName }}</div><div style="font-size:12px;color:#6B7280">{{ t.productCode }}</div></div>
            <div style="text-align:right"><div style="font-weight:700">{{ t.count }}</div><div style="font-size:12px;color:#6B7280">achats</div></div>
          </div>
        </div>
        <div style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;padding:14px 14px 8px;box-shadow:0 1px 2px rgba(0,0,0,0.04)" *ngIf="topReturnedProducts.length > 0">
          <h4 style="margin:0 0 10px 0">Top retours produits</h4>
          <div *ngFor="let t of topReturnedProducts" style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #F3F4F6">
            <div style="width:40px;height:40px;background:#FEE2E2;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0">
              <img *ngIf="t.imageUrl; else qualityReturnedFallback" [src]="t.imageUrl" [alt]="t.productName" style="width:100%;height:100%;object-fit:cover;display:block" />
              <ng-template #qualityReturnedFallback>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
              </ng-template>
            </div>
            <div style="flex:1"><div style="font-weight:600">{{ t.productName }}</div><div style="font-size:12px;color:#6B7280">{{ t.productCode }}</div></div>
            <div style="text-align:right"><div style="font-weight:700">{{ t.returns }}</div><div style="font-size:12px;color:#6B7280">retours</div></div>
          </div>
        </div>
      </div>

      <!-- Recent Returns -->
      <section class="recent-section">
        <div class="section-head">
          <h2>Retours récents</h2>
          <button class="link-btn" (click)="goToReturns()">Voir tout →</button>
        </div>

        <!-- Search + Filter + Sort toolbar -->
        <div class="recent-toolbar">
          <div class="search-wrap-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" placeholder="Rechercher…"
                   [value]="homeSearch" (input)="setHomeSearch($any($event.target).value)" />
          </div>
          <select class="filter-select" [value]="homeStatusFilter" (change)="setHomeFilter($any($event.target).value)">
            <option value="TOUS">Tous les statuts</option>
            <option value="INITIE">Initiés</option>
            <option value="EN_ATTENTE_QUALITE">En attente qualité</option>
            <option value="APPROUVE">Approuvés</option>
            <option value="REJETE">Rejetés</option>
            <option value="TRAITE">Traités</option>
          </select>
          <button class="sort-btn-sm" (click)="toggleHomeSort()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="9" y2="18"/></svg>
            {{ homeSortDir === 'desc' ? '↓ Plus récent' : '↑ Plus ancien' }}
          </button>
        </div>

        <div *ngIf="recentReturns.length === 0" class="empty-state">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
          <p>Aucun retour correspondant</p>
        </div>

        <div class="recent-table" *ngIf="recentReturns.length > 0">
          <div class="recent-table-head">
            <span>N° Retour</span>
            <span>Produit</span>
            <span>Client</span>
            <span>Statut</span>
            <span>Date</span>
          </div>
          <div class="recent-table-row" *ngFor="let r of recentReturns" (click)="openDetail(r)">
            <span class="td-mono">{{ r.numeroRetour }}</span>
            <span class="td-product">{{ r.productNom }}</span>
            <span>{{ r.clientNom }}</span>
            <span class="status-badge" [ngClass]="statusClass(r.etatTraitement)">{{ statusLabel(r.etatTraitement) }}</span>
            <span class="td-date">{{ r.dateCreation | date:'dd/MM/yyyy' }}</span>
          </div>
        </div>
      </section>

      <section class="recent-section" style="margin-top:16px">
        <div class="section-head">
          <h2>Réclamations clients</h2>
          <button class="link-btn" (click)="goToReclamations()">Voir tout →</button>
        </div>
        <div *ngIf="reclamations.length === 0" class="empty-state">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <p>Aucune réclamation reçue</p>
        </div>
        <div class="recent-table" *ngIf="reclamations.length > 0">
          <div class="recent-table-head">
            <span>Client</span>
            <span>Sujet</span>
            <span>Message</span>
            <span>Statut</span>
            <span>Date</span>
          </div>
          <div class="recent-table-row" *ngFor="let r of reclamations.slice(0, 5)" (click)="goToReclamations()">
            <span>{{ r.clientNom }}</span>
            <span class="td-product">{{ r.sujet }}</span>
            <span class="td-desc">{{ r.description | slice:0:55 }}{{ r.description.length > 55 ? '…' : '' }}</span>
            <span class="status-badge" [ngClass]="reclamationStatusClass(r.statut)">{{ reclamationStatusLabel(r.statut) }}</span>
            <span class="td-date">{{ r.dateCreation | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>
        </div>
      </section>
    </div>

    <!-- ═══ RETURNS LIST ══════════════════════════════════════════════ -->
    <div *ngIf="!loading && view === 'returns'" class="page-returns">
      <header class="page-header">
        <div>
          <h1>Retours produits</h1>
          <p class="page-sub">{{ activeReturns.length }} actif(s) · {{ historyReturns.length }} traité(s)</p>
        </div>
        <button class="btn-primary" (click)="loadReturns()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-.08-4.43"/></svg>
          Actualiser
        </button>
      </header>

      <!-- Search + Sort toolbar -->
      <div class="returns-toolbar">
        <div class="search-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Rechercher par N°, produit, client, raison…"
                 [value]="searchTerm" (input)="setSearch($any($event.target).value)" />
        </div>
        <button class="sort-btn" (click)="toggleSort()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="9" y2="18"/></svg>
          Date {{ sortDir === 'desc' ? '↓ Plus récent' : '↑ Plus ancien' }}
        </button>
      </div>

      <!-- Error -->
      <div *ngIf="error" class="error-banner">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        {{ error }}
      </div>

      <!-- ── ACTIVE RETURNS ─────────────────────────────────────────── -->
      <div class="section-block">
        <div class="section-block-head">
          <div class="section-block-title">
            <span class="section-dot active-dot"></span>
            À traiter
            <span class="section-count">{{ activeReturns.length }}</span>
          </div>
        </div>

        <div *ngIf="activeReturns.length === 0 && !error" class="empty-state-sm">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><polyline points="20 6 9 17 4 12"/></svg>
          <p>Aucun retour en attente de traitement</p>
        </div>

        <div class="returns-table" *ngIf="activeReturns.length > 0">
          <div class="table-head">
            <span>N° Retour</span>
            <span>Produit</span>
            <span>Client</span>
            <span>Raison</span>
            <span>Statut</span>
            <span>Date</span>
            <span>Actions</span>
          </div>
          <div class="table-row" *ngFor="let r of activeReturns" (click)="openDetail(r)">
            <span class="td-mono">{{ r.numeroRetour }}</span>
            <span class="td-product">{{ r.productNom }}</span>
            <span class="td-client">{{ r.clientNom }}</span>
            <span class="td-raison">{{ r.raison | slice:0:45 }}{{ r.raison.length > 45 ? '…' : '' }}</span>
            <span class="status-badge" [ngClass]="statusClass(r.etatTraitement)">{{ statusLabel(r.etatTraitement) }}</span>
            <span class="td-date">{{ r.dateCreation | date:'dd/MM/yy' }}</span>
            <span class="td-actions" (click)="$event.stopPropagation()">
              <button class="icon-btn green" title="Approuver" (click)="updateStatus(r, 'APPROUVE')"
                      [disabled]="isFinal(r.etatTraitement)" [class.locked]="isFinal(r.etatTraitement)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </button>
              <button class="icon-btn red" title="Rejeter" (click)="updateStatus(r, 'REJETE')"
                      [disabled]="isFinal(r.etatTraitement)" [class.locked]="isFinal(r.etatTraitement)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
              <button class="icon-btn blue" title="Voir détail" (click)="openDetail(r)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </span>
          </div>
        </div>
      </div>

      <!-- ── HISTORY ────────────────────────────────────────────────── -->
      <div class="section-block" style="margin-top:1.5rem">
        <div class="section-block-head clickable" (click)="historyExpanded = !historyExpanded">
          <div class="section-block-title">
            <span class="section-dot history-dot"></span>
            Historique
            <span class="section-count">{{ historyReturns.length }}</span>
          </div>
          <button class="collapse-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                 [style.transform]="historyExpanded ? 'rotate(180deg)' : 'rotate(0deg)'"
                 style="transition:transform 0.2s">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
            {{ historyExpanded ? 'Réduire' : 'Afficher' }}
          </button>
        </div>

        <div *ngIf="historyExpanded">
          <div *ngIf="historyReturns.length === 0" class="empty-state-sm">
            <p>Aucun retour traité</p>
          </div>

          <div class="returns-table history-table" *ngIf="historyReturns.length > 0">
            <div class="table-head">
              <span>N° Retour</span>
              <span>Produit</span>
              <span>Client</span>
              <span>Raison</span>
              <span>Décision</span>
              <span>Date</span>
              <span>Détail</span>
            </div>
            <div class="table-row history-row" *ngFor="let r of historyReturns" (click)="openDetail(r)">
              <span class="td-mono">{{ r.numeroRetour }}</span>
              <span class="td-product">{{ r.productNom }}</span>
              <span class="td-client">{{ r.clientNom }}</span>
              <span class="td-raison">{{ r.raison | slice:0:45 }}{{ r.raison.length > 45 ? '…' : '' }}</span>
              <span class="status-badge" [ngClass]="statusClass(r.etatTraitement)">{{ statusLabel(r.etatTraitement) }}</span>
              <span class="td-date">{{ r.dateCreation | date:'dd/MM/yy' }}</span>
              <span class="td-actions" (click)="$event.stopPropagation()">
                <button class="icon-btn blue" title="Voir détail" (click)="openDetail(r)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="!loading && view === 'reclamations'" class="page-returns">
      <header class="page-header">
        <div>
          <h1>Réclamations clients</h1>
          <p class="page-sub">{{ filteredReclamations.length }} réclamation(s) affichée(s)</p>
        </div>
        <button class="btn-primary" (click)="loadReclamations()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-.08-4.43"/></svg>
          Actualiser
        </button>
      </header>

      <div class="recent-toolbar">
        <div class="search-wrap-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Rechercher…" [value]="reclamationSearch" (input)="setReclamationSearch($any($event.target).value)" />
        </div>
        <select class="filter-select" [value]="reclamationFilter" (change)="setReclamationFilter($any($event.target).value)">
          <option value="TOUS">Tous les statuts</option>
          <option value="OUVERTE">Ouvertes</option>
          <option value="EN_COURS">En cours</option>
          <option value="RESOLUE">Résolues</option>
          <option value="FERMEE">Fermées</option>
        </select>
      </div>

      <div *ngIf="filteredReclamations.length === 0" class="empty-state">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <p>Aucune réclamation correspondante</p>
      </div>

      <div class="recent-table" *ngIf="filteredReclamations.length > 0">
        <div class="recent-table-head">
          <span>Client</span>
          <span>Sujet</span>
          <span>Message</span>
          <span>Statut</span>
          <span>Date</span>
        </div>
        <div class="recent-table-row" *ngFor="let r of filteredReclamations" (click)="openReclamationDetail(r)">
          <span>{{ r.clientNom }}</span>
          <span class="td-product">{{ r.sujet }}</span>
          <span class="td-desc">{{ r.description | slice:0:140 }}</span>
          <span class="status-badge" [ngClass]="reclamationStatusClass(r.statut)">{{ reclamationStatusLabel(r.statut) }}</span>
          <span class="td-date">{{ r.dateCreation | date:'dd/MM/yyyy HH:mm' }}</span>
        </div>
      </div>
    </div>

    <div *ngIf="!loading && view === 'reclamation-detail' && selectedReclamation" class="page-detail">
      <header class="page-header">
        <button class="back-btn" (click)="view = 'reclamations'; selectedReclamation = null; reclamationActionMsg = ''">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          Retour aux réclamations
        </button>
        <div class="detail-header-right">
          <span class="status-badge lg" [ngClass]="reclamationStatusClass(selectedReclamation.statut)">{{ reclamationStatusLabel(selectedReclamation.statut) }}</span>
        </div>
      </header>
      <div class="detail-layout">
        <div class="detail-main">
          <div class="detail-card">
            <div class="detail-card-title">Détails de la réclamation</div>
            <div class="info-grid">
              <div class="info-row"><span class="info-label">Client</span><span class="info-val">{{ selectedReclamation.clientNom }}</span></div>
              <div class="info-row"><span class="info-label">Sujet</span><span class="info-val">{{ selectedReclamation.sujet }}</span></div>
              <div class="info-row full"><span class="info-label">Message</span><span class="info-val">{{ selectedReclamation.description }}</span></div>
              <div class="info-row"><span class="info-label">Créée le</span><span class="info-val">{{ selectedReclamation.dateCreation | date:'dd MMM yyyy, HH:mm' }}</span></div>
            </div>
          </div>
        </div>
        <div class="detail-side">
          <div class="detail-card response-card">
            <div class="detail-card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              Réponse au client
            </div>
            <p class="field-hint">Saisissez votre réponse ci-dessous pour informer le client de l'avancement de sa demande.</p>
            <textarea rows="8" [(ngModel)]="reclamationResponseText" 
                      placeholder="Votre message ici..."
                      class="response-textarea"></textarea>
            
            <div class="response-actions">
              <button class="btn-primary" (click)="respondToReclamation(selectedReclamation, 'RESOLUE')" [disabled]="reclamationActionLoading">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Enregistrer & Résoudre
              </button>
              <button class="btn-action-outline orange" (click)="respondToReclamation(selectedReclamation, 'EN_COURS')" [disabled]="reclamationActionLoading">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                Marquer en cours
              </button>
            </div>
            <div *ngIf="reclamationActionMsg" class="action-msg" [class.action-msg-ok]="reclamationActionMsg.startsWith('✅')">{{ reclamationActionMsg }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ DETAIL VIEW ═══════════════════════════════════════════════ -->
    <div *ngIf="!loading && view === 'detail' && selectedReturn" class="page-detail">
      <header class="page-header">
        <button class="back-btn" (click)="view = 'returns'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          Retour à la liste
        </button>
        <div class="detail-header-right">
          <span class="status-badge lg" [ngClass]="statusClass(selectedReturn.etatTraitement)">{{ statusLabel(selectedReturn.etatTraitement) }}</span>
        </div>
      </header>

      <div class="detail-layout">

        <!-- Left: Return info -->
        <div class="detail-main">

          <!-- Return Info Card -->
          <div class="detail-card">
            <div class="detail-card-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
              Informations du retour
            </div>
            <div class="info-grid">
              <div class="info-row">
                <span class="info-label">N° Retour</span>
                <span class="info-val mono">{{ selectedReturn.numeroRetour }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Produit</span>
                <span class="info-val">{{ selectedReturn.productNom }} <span class="code-chip">{{ selectedReturn.productCode }}</span></span>
              </div>
              <div class="info-row">
                <span class="info-label">Client</span>
                <span class="info-val">{{ selectedReturn.clientNom }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Date de création</span>
                <span class="info-val">{{ selectedReturn.dateCreation | date:'dd MMMM yyyy, HH:mm' }}</span>
              </div>
              <div class="info-row" *ngIf="selectedReturn.dateDernierTraitement">
                <span class="info-label">Dernier traitement</span>
                <span class="info-val">{{ selectedReturn.dateDernierTraitement | date:'dd MMMM yyyy, HH:mm' }}</span>
              </div>
              <div class="info-row full">
                <span class="info-label">Raison</span>
                <span class="info-val">{{ selectedReturn.raison }}</span>
              </div>
            </div>

            <!-- Image -->
            <div class="detail-image-section" *ngIf="selectedReturn.imageRetourUrl">
              <span class="info-label">Photo du retour</span>
              <img [src]="selectedReturn.imageRetourUrl" alt="Image retour" class="return-img" />
            </div>
          </div>

          <!-- Action Buttons Card -->
          <div class="detail-card">
            <div class="detail-card-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              Actions
            </div>
            <!-- Lock notice when already finalized -->
            <div *ngIf="isFinal(selectedReturn.etatTraitement)" class="final-notice">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Ce retour est <strong>{{ statusLabel(selectedReturn.etatTraitement) }}</strong> — aucune modification possible.
            </div>
            <div class="action-buttons">
              <button class="btn-action green" (click)="updateStatus(selectedReturn, 'APPROUVE')"
                      [disabled]="actionLoading || isFinal(selectedReturn.etatTraitement)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Valider
              </button>
              <button class="btn-action red" (click)="updateStatus(selectedReturn, 'REJETE')"
                      [disabled]="actionLoading || isFinal(selectedReturn.etatTraitement)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                Rejeter
              </button>
              <button class="btn-action orange" (click)="updateStatus(selectedReturn, 'EN_ATTENTE_QUALITE')"
                      [disabled]="actionLoading || isFinal(selectedReturn.etatTraitement)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                En cours
              </button>
            </div>
            <div *ngIf="actionMsg" class="action-msg" [class.action-msg-ok]="actionMsg.startsWith('✅')">{{ actionMsg }}</div>
          </div>

          <!-- Non-conformities Card -->
          <div class="detail-card">
            <div class="detail-card-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              Non-conformités
            </div>

            <!-- Loading NC -->
            <div *ngIf="loadingNC" class="nc-loading">
              <div class="spinner-sm"></div>
              Chargement...
            </div>

            <!-- NC List -->
            <div *ngIf="!loadingNC && nonConformities.length === 0" class="nc-empty">
              Aucune non-conformité enregistrée pour ce retour.
            </div>
            <div class="nc-list" *ngIf="!loadingNC && nonConformities.length > 0">
              <div class="nc-item" *ngFor="let nc of nonConformities">
                <div class="nc-header">
                  <span class="gravite-badge" [ngClass]="graviteClass(nc.gravite)">{{ nc.gravite }}</span>
                  <span class="nc-date">{{ nc.dateCreation | date:'dd/MM/yyyy' }}</span>
                </div>
                <p class="nc-desc">{{ nc.description }}</p>
                <div class="nc-client-message">
                  <span class="nc-client-message-label">Message au client</span>
                  <p>{{ nc.messageClient }}</p>
                </div>
              </div>
            </div>

            <!-- Add NC Form -->
            <div class="nc-form">
              <div class="nc-form-title">Ajouter une non-conformité</div>
              <div class="field">
                <label>Description <span class="req">*</span></label>
                <textarea [(ngModel)]="ncDescription" rows="3" placeholder="Décrivez la non-conformité observée…" class="textarea-field"></textarea>
              </div>
              <div class="field">
                <label>Gravité <span class="req">*</span></label>
                <select [(ngModel)]="ncGravite" class="select-field">
                  <option value="">— Sélectionnez —</option>
                  <option value="BASSE">BASSE</option>
                  <option value="MOYENNE">MOYENNE</option>
                  <option value="HAUTE">HAUTE</option>
                  <option value="CRITIQUE">CRITIQUE</option>
                </select>
              </div>
              <div class="field">
                <label>Message au client <span class="req">*</span></label>
                <textarea [(ngModel)]="ncMessageClient" rows="3" placeholder="Expliquez au client pourquoi la demande est acceptée ou refusée…" class="textarea-field"></textarea>
              </div>
              <button class="btn-primary" (click)="addNonConformity()" [disabled]="ncLoading || !ncDescription || !ncGravite || !ncMessageClient">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                {{ ncLoading ? 'Enregistrement...' : 'Ajouter' }}
              </button>
              <div *ngIf="ncMsg" class="action-msg" [class.action-msg-ok]="ncMsg.startsWith('✅')">{{ ncMsg }}</div>
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- ═══ CALENDAR ════════════════════════════════════════════════ -->
    <div *ngIf="view === 'calendar'" class="page-calendar">
      <header class="page-header">
        <div>
          <h1>Calendrier</h1>
          <p class="page-sub">Gérez vos événements et rendez-vous</p>
        </div>
        <button class="btn-primary" (click)="openCalendarModal()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nouvel événement
        </button>
      </header>

      <div class="cal-outer">
        <!-- Left: month nav + events -->
        <div class="cal-left">
          <div class="cal-month-nav">
            <button class="cal-nav-btn" (click)="calPrevMonth()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <span class="cal-month-label">{{ calMonthYear }}</span>
            <button class="cal-nav-btn" (click)="calNextMonth()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>

          <div class="cal-events-panel" *ngIf="calSelectedDate">
            <h4 class="cal-events-title">Événements du {{ formatCalDate(calSelectedDate) }}</h4>
            <div class="cal-events-list">
              <div class="cal-event-row" *ngFor="let e of getCalEvents(calSelectedDate)">
                <div class="cal-event-time">{{ e.time }}</div>
                <div class="cal-event-info">
                  <div class="cal-event-name">{{ e.title }}</div>
                  <div class="cal-event-desc" *ngIf="e.description">{{ e.description }}</div>
                </div>
                <button class="cal-event-del" (click)="deleteCalEvent(e.id)" title="Supprimer">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
              <div *ngIf="getCalEvents(calSelectedDate).length === 0" class="cal-no-events">
                Aucun événement ce jour
              </div>
            </div>
          </div>
          <div class="cal-events-panel cal-events-empty" *ngIf="!calSelectedDate">
            <p>Sélectionnez un jour pour voir les événements</p>
          </div>
        </div>

        <!-- Right: calendar grid -->
        <div class="cal-right">
          <div class="cal-grid-wrap">
            <div class="cal-day-hdr" *ngFor="let d of calWeekDays">{{ d }}</div>
            <div *ngFor="let day of calDays" class="cal-cell"
                 [class.other-month]="!day.currentMonth"
                 [class.today]="day.isToday"
                 [class.selected]="day.date === calSelectedDate"
                 [class.has-events]="day.events.length > 0"
                 (click)="calSelectDate(day.date)">
              <span class="cal-num">{{ day.day }}</span>
              <div class="cal-dots" *ngIf="day.events.length > 0">
                <span class="cal-dot" *ngFor="let e of day.events.slice(0,3)"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- New event modal -->
      <div class="cal-modal-overlay" *ngIf="calModalVisible" (click)="closeCalendarModal()">
        <div class="cal-modal" (click)="$event.stopPropagation()">
          <div class="cal-modal-head">
            <h3>Nouvel événement</h3>
            <button class="cal-modal-close" (click)="closeCalendarModal()">×</button>
          </div>
          <div class="cal-modal-body" *ngIf="calNewEvent">
            <div class="cal-field"><label>Date *</label><input type="date" [(ngModel)]="calNewEvent.date" /></div>
            <div class="cal-field"><label>Heure</label><input type="time" [(ngModel)]="calNewEvent.time" /></div>
            <div class="cal-field"><label>Titre *</label><input [(ngModel)]="calNewEvent.title" placeholder="Réunion, inspection…" /></div>
            <div class="cal-field"><label>Description</label><textarea [(ngModel)]="calNewEvent.description" rows="3" placeholder="Détails…"></textarea></div>
          </div>
          <div class="cal-modal-foot">
            <button class="btn-ghost" (click)="closeCalendarModal()">Annuler</button>
            <button class="btn-primary" (click)="saveCalEvent()">Enregistrer</button>
          </div>
        </div>
      </div>
    </div>

  </main>
</div>
  `,
  styles: [`
    :host {
      display: block;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
      background: #FFFFFF;
      min-height: 100vh;
    }

    /* ── Shell ──────────────────────────────────────────────────────── */
    .app-shell {
      display: flex;
      min-height: 100vh;
    }

    /* ── Sidebar ────────────────────────────────────────────────────── */
    .sidebar {
      width: 260px;
      min-width: 260px;
      background: #FFFFFF;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      border-right: 1px solid #E6EEF9;
    }
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 1.75rem 1.5rem 1.25rem;
      border-bottom: 1px solid #F1F5F9;
    }
    .brand-icon {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: #00008B;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      flex-shrink: 0;
    }
    .brand-name {
      font-size: 16px;
      font-weight: 700;
      color: #00008B;
      letter-spacing: -0.3px;
    }
    .sidebar-nav {
      flex: 1;
      padding: 1.25rem 1rem;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0.7rem 0.95rem;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      color: #0F172A;
      background: transparent;
      border: none;
      cursor: pointer;
      text-align: left;
      transition: all 0.18s;
    }
    .nav-item svg { color: #00008B; }
    .nav-item:hover { background: #F8FAFF; color: #00008B; }
    .nav-item.active { background: #E6F0FF; color: #00008B; }
    .nav-badge {
      margin-left: auto;
      background: #FF4757;
      color: white;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 20px;
      min-width: 24px;
      text-align: center;
    }
    .sidebar-footer {
      padding: 1.25rem 1rem 1.5rem;
      border-top: 1px solid #F1F5F9;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .user-chip {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      background: #E6F0FF;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 700;
      color: #00008B;
      flex-shrink: 0;
    }
    .user-info { display: flex; flex-direction: column; gap: 2px; }
    .user-name { font-size: 13.5px; font-weight: 700; color: #0F172A; }
    .user-role { font-size: 12px; color: #64748B; }
    .logout-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0.65rem 1rem;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 600;
      color: #0F172A;
      background: transparent;
      border: 1px solid #E6EEF9;
      cursor: pointer;
      transition: all 0.18s;
      width: 100%;
    }
    .logout-btn:hover { background: #FFF3F4; color: #C0262E; border-color: #FECACA; }

    /* ── Main ───────────────────────────────────────────────────────── */
    .main {
      flex: 1;
      overflow-y: auto;
      padding: 2.5rem 3rem;
      min-height: 100vh;
      background: #FAFBFC;
    }

    /* ── Loading ────────────────────────────────────────────────────── */
    .loading-overlay {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      gap: 1rem;
      color: #64748B;
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #E2E8F0;
      border-top-color: #00008B;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    .spinner-sm {
      width: 18px;
      height: 18px;
      border: 2px solid #E2E8F0;
      border-top-color: #00008B;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      display: inline-block;
      margin-right: 6px;
      vertical-align: middle;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ── Page header ────────────────────────────────────────────────── */
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2.5rem;
      gap: 1rem;
    }
    .page-header h1 {
      font-size: 28px;
      font-weight: 700;
      color: #00008B;
      letter-spacing: -0.5px;
      margin: 0 0 6px;
    }
    .page-sub { font-size: 14px; color: #64748B; margin: 0; font-weight: 500; }

    /* ── Buttons ────────────────────────────────────────────────────── */
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0.7rem 1.3rem;
      background: #00008B;
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-primary:hover { background: #000063; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0, 0, 139, 0.15); }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0.65rem 1.1rem;
      background: white;
      color: #00008B;
      border: 1.5px solid #E2E8F0;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }
    .back-btn:hover { border-color: #00008B; background: #F8F9FF; }

    /* ── KPI row ────────────────────────────────────────────────────── */
    .kpi-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 2rem;
    }
    .kpi-card {
      background: white;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.2rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      transition: all 0.2s;
    }
    .kpi-card:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 139, 0.08);
      transform: translateY(-2px);
    }
    .kpi-icon {
      width: 50px;
      height: 50px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .kpi-icon-blue { background: #F0F4FF; color: #00008B; }
    .kpi-icon-orange { background: #FEF3C7; color: #D97706; }
    .kpi-icon-green { background: #DCFCE7; color: #16A34A; }
    .kpi-icon-red { background: #FEE2E2; color: #DC2626; }
    .kpi-body { display: flex; flex-direction: column; gap: 4px; }
    .kpi-value {
      font-size: 28px;
      font-weight: 700;
      color: #00008B;
      line-height: 1;
    }
    .kpi-value.kpi-warn { color: #D97706; }
    .kpi-value.kpi-ok { color: #16A34A; }
    .kpi-value.kpi-danger { color: #DC2626; }
    .kpi-label { font-size: 13px; color: #64748B; font-weight: 600; }

    /* ── Quick actions ──────────────────────────────────────────────── */
    .quick-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 2.5rem;
    }
    .action-card {
      display: flex;
      align-items: center;
      gap: 1.2rem;
      background: white;
      border: 1.5px solid #E2E8F0;
      border-radius: 12px;
      padding: 1.3rem;
      cursor: pointer;
      text-align: left;
      transition: all 0.2s;
    }
    .action-card:hover {
      border-color: #00008B;
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(0, 0, 139, 0.1);
    }
    .action-card.accent { border-color: #00008B; background: #F8F9FF; }
    .action-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: #F0F4FF;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: #00008B;
    }
    .action-card.accent .action-icon { background: #E0E8FF; }
    .action-text { flex: 1; display: flex; flex-direction: column; gap: 4px; }
    .action-text strong { font-size: 15px; font-weight: 700; color: #00008B; }
    .action-text span { font-size: 13px; color: #64748B; }
    .action-arrow { color: #CBD5E1; flex-shrink: 0; }

    /* ── Recent section ─────────────────────────────────────────────── */
    .recent-section { }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.2rem;
    }
    .section-head h2 { font-size: 17px; font-weight: 700; color: #00008B; margin: 0; }
    .link-btn {
      font-size: 14px;
      color: #00008B;
      background: none;
      border: none;
      cursor: pointer;
      font-weight: 600;
    }
    .link-btn:hover { opacity: 0.8; }

    /* Recent toolbar */
    .recent-toolbar {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }
    .search-wrap-sm {
      display: flex;
      align-items: center;
      gap: 8px;
      background: white;
      border: 1.5px solid #E2E8F0;
      border-radius: 10px;
      padding: 0.65rem 1rem;
      flex: 1;
      min-width: 200px;
      max-width: 320px;
    }
    .search-wrap-sm svg { color: #94A3B8; flex-shrink: 0; }
    .search-wrap-sm input { border: none; outline: none; font-size: 14px; font-family: inherit; color: #0F172A; width: 100%; background: transparent; }
    .search-wrap-sm input::placeholder { color: #94A3B8; }
    .filter-select {
      padding: 0.65rem 1rem;
      border: 1.5px solid #E2E8F0;
      border-radius: 10px;
      font-size: 14px;
      font-family: inherit;
      color: #334155;
      background: white;
      cursor: pointer;
      outline: none;
      font-weight: 500;
    }
    .filter-select:focus { border-color: #00008B; }
    .sort-btn-sm {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 0.65rem 1rem;
      background: white;
      border: 1.5px solid #E2E8F0;
      border-radius: 10px;
      font-size: 13.5px;
      font-weight: 600;
      color: #334155;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    .sort-btn-sm:hover { border-color: #00008B; color: #00008B; }

    /* ── Tables ─────────────────────────────────────────────────────── */
    .recent-table, .returns-table {
      background: white;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .history-table { opacity: 0.85; }
    .history-row { background: #F8FAFC; }
    .history-row:hover { background: #F0F4FF !important; }

    .recent-table-head, .table-head {
      display: grid;
      padding: 0.9rem 1.5rem;
      background: #F8FAFC;
      border-bottom: 1px solid #E2E8F0;
      font-size: 12px;
      font-weight: 700;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .recent-table-head { grid-template-columns: 1.5fr 2fr 2fr 1.5fr 1.2fr; }
    .table-head { grid-template-columns: 1.4fr 1.6fr 1.2fr 2fr 1.4fr 1fr 1fr; }
    .recent-table-row, .table-row {
      display: grid;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #F1F5F9;
      font-size: 14px;
      color: #334155;
      align-items: center;
      cursor: pointer;
      transition: all 0.15s;
    }
    .recent-table-row { grid-template-columns: 1.5fr 2fr 2fr 1.5fr 1.2fr; }
    .table-row { grid-template-columns: 1.4fr 1.6fr 1.2fr 2fr 1.4fr 1fr 1fr; }
    .recent-table-row:last-child, .table-row:last-child { border-bottom: none; }
    .recent-table-row:hover, .table-row:hover { background: #F8F9FF; }
    .td-mono { font-family: 'Courier New', monospace; font-size: 12.5px; color: #64748B; }
    .td-product { font-weight: 700; color: #00008B; }
    .td-client { color: #334155; font-weight: 500; }
    .td-raison { color: #64748B; font-size: 13.5px; }
    .td-date { color: #94A3B8; font-size: 13px; }
    .td-actions { display: flex; gap: 8px; align-items: center; }

    /* ── Returns toolbar ────────────────────────────────────────────── */
    .returns-toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .search-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      background: white;
      border: 1.5px solid #E2E8F0;
      border-radius: 10px;
      padding: 0.75rem 1.1rem;
      flex: 1;
      min-width: 280px;
      max-width: 480px;
    }
    .search-wrap svg { color: #94A3B8; flex-shrink: 0; }
    .search-wrap input { border: none; outline: none; font-size: 14px; font-family: inherit; color: #0F172A; width: 100%; background: transparent; }
    .search-wrap input::placeholder { color: #94A3B8; }
    .sort-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0.75rem 1.1rem;
      background: white;
      border: 1.5px solid #E2E8F0;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      color: #334155;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    .sort-btn:hover { border-color: #00008B; color: #00008B; }

    /* ── Section blocks ─────────────────────────────────────────────── */
    .section-block { }
    .section-block-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid #E2E8F0;
    }
    .section-block-head.clickable { cursor: pointer; }
    .section-block-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 15px;
      font-weight: 700;
      color: #00008B;
    }
    .section-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .active-dot { background: #F97316; }
    .history-dot { background: #94A3B8; }
    .section-count {
      background: #F1F5F9;
      color: #64748B;
      font-size: 12px;
      font-weight: 700;
      padding: 2px 10px;
      border-radius: 20px;
    }
    .collapse-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      background: none;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 0.4rem 0.85rem;
      font-size: 13px;
      font-weight: 600;
      color: #64748B;
      cursor: pointer;
      transition: all 0.2s;
    }
    .collapse-btn:hover { border-color: #00008B; color: #00008B; }
    .empty-state-sm {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 1.5rem;
      background: white;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      color: #94A3B8;
      font-size: 14px;
    }

    /* ── Icon buttons ───────────────────────────────────────────────── */
    .icon-btn {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s;
      font-weight: 600;
    }
    .icon-btn.green { background: #DCFCE7; color: #16A34A; }
    .icon-btn.green:hover:not(:disabled) { background: #16A34A; color: white; }
    .icon-btn.red { background: #FEE2E2; color: #DC2626; }
    .icon-btn.red:hover:not(:disabled) { background: #DC2626; color: white; }
    .icon-btn.blue { background: #E0E8FF; color: #00008B; }
    .icon-btn.blue:hover:not(:disabled) { background: #00008B; color: white; }
    .icon-btn:disabled, .icon-btn.locked {
      opacity: 0.35;
      cursor: not-allowed;
      pointer-events: none;
    }

    /* ── Status badges ──────────────────────────────────────────────── */
    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
      letter-spacing: 0.3px;
    }
    .status-badge.lg { font-size: 14px; padding: 6px 16px; }
    .status-initie { background: #F1F5F9; color: #64748B; }
    .status-attente { background: #FEF3C7; color: #B45309; }
    .status-approuve { background: #DCFCE7; color: #16A34A; }
    .status-rejete { background: #FEE2E2; color: #DC2626; }
    .status-traite { background: #E0E8FF; color: #00008B; }

    /* ── Gravite badges ─────────────────────────────────────────────── */
    .gravite-badge {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.3px;
    }
    .gravite-basse { background: #DCFCE7; color: #16A34A; }
    .gravite-moyenne { background: #FEF3C7; color: #B45309; }
    .gravite-haute { background: #FEE2E2; color: #DC2626; }
    .gravite-critique { background: #450A0A; color: #FCA5A5; }

    /* ── Filter tabs ────────────────────────────────────────────────── */
    .filter-tabs {
      display: flex;
      gap: 6px;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .tab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0.55rem 1.1rem;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      color: #64748B;
      background: white;
      border: 1.5px solid #E2E8F0;
      cursor: pointer;
      transition: all 0.2s;
    }
    .tab:hover { border-color: #00008B; color: #00008B; }
    .tab.active { background: #00008B; color: white; border-color: #00008B; }
    .tab-count {
      background: rgba(0,0,0,0.1);
      border-radius: 20px;
      padding: 0 8px;
      font-size: 11px;
      font-weight: 700;
    }
    .tab.active .tab-count { background: rgba(255,255,255,0.25); }

    /* ── Error banner ───────────────────────────────────────────────── */
    .error-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 1rem 1.25rem;
      background: #FEE2E2;
      border: 1px solid #FECACA;
      border-radius: 12px;
      color: #DC2626;
      font-size: 14px;
      margin-bottom: 1.25rem;
      font-weight: 500;
    }

    /* ── Empty state ────────────────────────────────────────────────── */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      color: #94A3B8;
      gap: 1rem;
      background: white;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
    }
    .empty-state p { font-size: 15px; margin: 0; }

    /* ── Detail layout ──────────────────────────────────────────────── */
    .detail-layout {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .detail-main { display: flex; flex-direction: column; gap: 1.5rem; }
    .detail-header-right { display: flex; align-items: center; gap: 12px; }

    /* ── Detail card ────────────────────────────────────────────────── */
    .detail-card {
      background: white;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
      padding: 1.75rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .detail-card-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 15px;
      font-weight: 700;
      color: #00008B;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #F1F5F9;
    }

    /* ── Info grid ──────────────────────────────────────────────────── */
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }
    .info-row {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .info-row.full { grid-column: 1 / -1; }
    .info-label { font-size: 12px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-val { font-size: 15px; color: #0F172A; font-weight: 600; }
    .mono { font-family: 'Courier New', monospace; font-size: 14px; }
    .code-chip {
      display: inline-block;
      background: #F1F5F9;
      color: #64748B;
      font-size: 12px;
      padding: 2px 8px;
      border-radius: 6px;
      margin-left: 8px;
      font-family: monospace;
      font-weight: 500;
    }

    /* ── Return image ───────────────────────────────────────────────── */
    .detail-image-section {
      margin-top: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .return-img {
      max-width: 360px;
      max-height: 270px;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
      object-fit: cover;
    }

    /* ── Action buttons ─────────────────────────────────────────────── */
    .action-buttons {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .btn-action {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 700;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-action:disabled { opacity: 0.35; cursor: not-allowed; }
    .btn-action.green { background: #DCFCE7; color: #16A34A; }
    .btn-action.green:hover:not(:disabled) { background: #16A34A; color: white; transform: translateY(-1px); }
    .btn-action.red { background: #FEE2E2; color: #DC2626; }
    .btn-action.red:hover:not(:disabled) { background: #DC2626; color: white; transform: translateY(-1px); }
    .btn-action.orange { background: #FEF3C7; color: #B45309; }
    .btn-action.orange:hover:not(:disabled) { background: #B45309; color: white; transform: translateY(-1px); }

    /* Final status notice */
    .final-notice {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0.85rem 1.25rem;
      background: #F1F5F9;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      font-size: 14px;
      color: #64748B;
      margin-bottom: 1rem;
      font-weight: 500;
    }
    .final-notice strong { color: #334155; }
    .action-msg {
      margin-top: 1rem;
      padding: 0.75rem 1.25rem;
      border-radius: 10px;
      font-size: 14px;
      background: #FEE2E2;
      color: #DC2626;
      border: 1px solid #FECACA;
      font-weight: 500;
    }
    .action-msg.action-msg-ok {
      background: #DCFCE7;
      color: #16A34A;
      border-color: #86EFAC;
    }

    /* ── Response Section ───────────────────────────────────────────── */
    .response-card { border-left: 4px solid #00008B; }
    .field-hint { font-size: 13px; color: #64748B; margin: -0.5rem 0 1.25rem; line-height: 1.5; }
    .response-textarea {
      width: 100%;
      padding: 1rem;
      border: 1.5px solid #E2E8F0;
      border-radius: 12px;
      font-size: 14px;
      font-family: inherit;
      color: #0F172A;
      background: #F8FAFC;
      resize: vertical;
      transition: all 0.2s;
      outline: none;
      min-height: 150px;
    }
    .response-textarea:focus {
      background: white;
      border-color: #00008B;
      box-shadow: 0 0 0 4px rgba(0, 0, 139, 0.08);
    }
    .response-actions { display: flex; gap: 12px; margin-top: 1.5rem; flex-wrap: wrap; }
    .btn-action-outline {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0.75rem 1.25rem;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 700;
      background: white;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-action-outline.orange { border: 1.5px solid #F97316; color: #F97316; }
    .btn-action-outline.orange:hover:not(:disabled) { background: #FFF7ED; transform: translateY(-1px); }
    .btn-action-outline:disabled { opacity: 0.5; cursor: not-allowed; }

    /* ── Non-conformities ───────────────────────────────────────────── */
    .nc-loading {
      display: flex;
      align-items: center;
      color: #64748B;
      font-size: 14px;
      padding: 1rem 0;
    }
    .nc-empty {
      color: #94A3B8;
      font-size: 14px;
      padding: 1rem 0;
      font-style: italic;
    }
    .nc-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 1.5rem;
    }
    .nc-item {
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      padding: 1rem;
    }
    .nc-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .nc-date { font-size: 12px; color: #94A3B8; font-weight: 500; }
    .nc-desc { font-size: 14px; color: #334155; margin: 0; line-height: 1.6; font-weight: 500; }
    .nc-form {
      border-top: 2px solid #F1F5F9;
      padding-top: 1.5rem;
      margin-top: 1.5rem;
    }
    .nc-form-title {
      font-size: 14px;
      font-weight: 700;
      color: #334155;
      margin-bottom: 1.25rem;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 1.25rem;
    }
    .field label {
      font-size: 13px;
      font-weight: 700;
      color: #334155;
    }
    .req { color: #DC2626; }
    .textarea-field, .select-field {
      padding: 0.75rem 1rem;
      border: 1.5px solid #E2E8F0;
      border-radius: 10px;
      font-size: 14px;
      color: #0F172A;
      background: white;
      font-family: inherit;
      transition: all 0.2s;
      resize: vertical;
    }
    .textarea-field:focus, .select-field:focus {
      outline: none;
      border-color: #00008B;
      box-shadow: 0 0 0 3px rgba(0, 0, 139, 0.1);
    }

    /* ── Calendar ───────────────────────────────────────────────────── */
    .page-calendar { }
    .cal-outer { display: grid; grid-template-columns: 360px 1fr; gap: 2rem; max-width: 1100px; align-items: start; }

    /* Left panel */
    .cal-left { display: flex; flex-direction: column; gap: 1.5rem; }
    .cal-month-nav { display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E2E8F0; border-radius: 12px; padding: 1.25rem; }
    .cal-month-label { font-size: 16px; font-weight: 700; color: #00008B; text-transform: capitalize; }
    .cal-nav-btn { width: 36px; height: 36px; border: none; background: #F1F5F9; border-radius: 10px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; color: #334155; }
    .cal-nav-btn:hover { background: #00008B; color: white; }
    .cal-events-panel { background: white; border: 1px solid #E2E8F0; border-radius: 12px; padding: 1.5rem; min-height: 140px; }
    .cal-events-panel.cal-events-empty { display: flex; align-items: center; justify-content: center; color: #94A3B8; font-size: 14px; }
    .cal-events-title { font-size: 15px; font-weight: 700; color: #00008B; margin: 0 0 1.25rem; }
    .cal-events-list { display: flex; flex-direction: column; gap: 10px; }
    .cal-event-row { display: flex; align-items: flex-start; gap: 12px; padding: 0.9rem 1.1rem; background: #F8F9FF; border-radius: 10px; border-left: 4px solid #00008B; }
    .cal-event-time { font-size: 12px; font-weight: 700; color: #00008B; min-width: 50px; padding-top: 2px; }
    .cal-event-info { flex: 1; }
    .cal-event-name { font-size: 14px; font-weight: 700; color: #0F172A; }
    .cal-event-desc { font-size: 13px; color: #64748B; margin-top: 2px; }
    .cal-event-del { background: none; border: none; cursor: pointer; color: #CBD5E1; padding: 2px; border-radius: 4px; transition: color 0.15s; flex-shrink: 0; }
    .cal-event-del:hover { color: #DC2626; }
    .cal-no-events { font-size: 14px; color: #94A3B8; text-align: center; padding: 1rem 0; }

    /* Right panel — grid */
    .cal-right { background: white; border: 1px solid #E2E8F0; border-radius: 12px; padding: 1.5rem; }
    .cal-grid-wrap { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; }
    .cal-day-hdr { text-align: center; font-size: 12px; font-weight: 700; color: #64748B; padding: 0.5rem 0; text-transform: uppercase; letter-spacing: 0.5px; }
    .cal-cell { aspect-ratio: 1; border: 1.5px solid #E2E8F0; border-radius: 10px; padding: 0.4rem; cursor: pointer; transition: all 0.2s; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; background: white; min-width: 0; }
    .cal-cell:hover { border-color: #00008B; background: #F8F9FF; }
    .cal-cell.other-month { opacity: 0.3; }
    .cal-cell.today { background: #F0F4FF; border-color: #00008B; }
    .cal-cell.selected { background: #00008B; border-color: #00008B; color: white; }
    .cal-cell.has-events { border-color: #00008B; }
    .cal-num { font-size: 13px; font-weight: 700; }
    .cal-dots { display: flex; gap: 2px; margin-top: auto; }
    .cal-dot { width: 5px; height: 5px; border-radius: 50%; background: #00008B; }
    .cal-cell.selected .cal-dot { background: white; }

    /* Calendar modal */
    .cal-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .cal-modal { background: white; border-radius: 16px; width: 440px; max-width: 95vw; box-shadow: 0 20px 60px rgba(0,0,0,0.15); }
    .cal-modal-head { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid #F1F5F9; }
    .cal-modal-head h3 { font-size: 17px; font-weight: 700; color: #00008B; margin: 0; }
    .cal-modal-close { background: none; border: none; font-size: 24px; cursor: pointer; color: #94A3B8; line-height: 1; }
    .cal-modal-close:hover { color: #334155; }
    .cal-modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem; }
    .cal-field { display: flex; flex-direction: column; gap: 6px; }
    .cal-field label { font-size: 14px; font-weight: 700; color: #334155; }
    .cal-field input, .cal-field textarea { padding: 0.75rem 1rem; border: 1.5px solid #E2E8F0; border-radius: 10px; font-size: 14px; font-family: inherit; color: #0F172A; outline: none; transition: all 0.2s; resize: vertical; }
    .cal-field input::placeholder, .cal-field textarea::placeholder { color: #94A3B8; }
    .cal-field input:focus, .cal-field textarea:focus { border-color: #00008B; box-shadow: 0 0 0 3px rgba(0, 0, 139, 0.1); }
    .cal-modal-foot { display: flex; justify-content: flex-end; gap: 12px; padding: 1.25rem 1.5rem; border-top: 1px solid #F1F5F9; }

    /* Button variants */
    .btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0.7rem 1.3rem;
      background: white;
      color: #334155;
      border: 1.5px solid #E2E8F0;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-ghost:hover { border-color: #00008B; color: #00008B; }
  `]
})
export class ReturnsListComponent implements OnInit {
  // ── State ──────────────────────────────────────────────────────────────────
  view: any = 'home';
  currentUser: any = null;
  loading = false;
  error = '';

  returns: ProductReturnDTO[] = [];
  statusFilter = 'TOUS';
  searchTerm = '';
  sortDir: 'desc' | 'asc' = 'desc';
  historyExpanded = false;

  reclamations: ReclamationDTO[] = [];
  filteredReclamations: ReclamationDTO[] = [];
  reclamationSearch = '';
  reclamationFilter: 'TOUS' | 'OUVERTE' | 'EN_COURS' | 'RESOLUE' | 'FERMEE' = 'TOUS';

  // Home view search/filter/sort
  homeSearch = '';
  homeStatusFilter = 'TOUS';
  homeSortDir: 'desc' | 'asc' = 'desc';

  // Cached computed values to prevent constant recalculation
  filteredReturns: ProductReturnDTO[] = [];
  activeReturns: ProductReturnDTO[] = [];
  historyReturns: ProductReturnDTO[] = [];
  recentReturns: ProductReturnDTO[] = [];
  pendingCount = 0;
  approvedCount = 0;
  rejectedCount = 0;

  // Top products widgets
  productCatalog: ProductDTO[] = [];
  allPurchases: any[] = [];
  topPurchasedProducts: any[] = [];
  topReturnedProducts: any[] = [];
  reclamationsCount = 0;

  selectedReturn: ProductReturnDTO | null = null;
  actionLoading = false;
  actionMsg = '';

  nonConformities: NonConformityDTO[] = [];
  loadingNC = false;
  ncDescription = '';
  ncGravite = '';
  ncMessageClient = '';
  ncLoading = false;
  ncMsg = '';


  // ── Constructor ────────────────────────────────────────────────────────────
  constructor(
    private authService: AuthService,
    private productService: ProductApiService,
    private http: HttpClient,
    private router: Router,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef,
    private calendarEventService: CalendarEventService,
    private reclamationService: ReclamationService
  ) {}

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadReturns();
    this.loadPurchasesForAnalytics();
    this.loadProducts();
    this.loadReclamations();
    this.generateCalendar();
    this.loadCalendarEvents();
  }

  // ── Computed ───────────────────────────────────────────────────────────────
  get initials(): string {
    if (!this.currentUser?.nom) return 'Q';
    return this.currentUser.nom
      .split(' ')
      .map((w: string) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  // Update cached computed values
  private updateComputedValues(): void {
    const ACTIVE_STATUSES = ['INITIE', 'EN_ATTENTE_QUALITE'];
    const HISTORY_STATUSES = ['APPROUVE', 'REJETE', 'TRAITE'];
    const productById = new Map<number, ProductDTO>();
    const productByCode = new Map<string, ProductDTO>();
    for (const product of this.productCatalog || []) {
      if (product.id != null) productById.set(product.id, product);
      if (product.code) productByCode.set(product.code, product);
    }

    // ── Returns list page ──────────────────────────────────────────────
    const q = this.searchTerm.trim().toLowerCase();
    let base = q
      ? this.returns.filter(r =>
          r.numeroRetour.toLowerCase().includes(q) ||
          r.productNom.toLowerCase().includes(q) ||
          r.clientNom.toLowerCase().includes(q) ||
          r.raison.toLowerCase().includes(q)
        )
      : this.returns;

    base = [...base].sort((a, b) => {
      const diff = new Date(a.dateCreation).getTime() - new Date(b.dateCreation).getTime();
      return this.sortDir === 'desc' ? -diff : diff;
    });

    this.activeReturns = base.filter(r => ACTIVE_STATUSES.includes(r.etatTraitement));
    this.historyReturns = base.filter(r => HISTORY_STATUSES.includes(r.etatTraitement));

    if (this.statusFilter === 'TOUS') {
      this.filteredReturns = base;
    } else {
      this.filteredReturns = base.filter(r => r.etatTraitement === this.statusFilter);
    }

    // ── Home page recent returns ───────────────────────────────────────
    const hq = this.homeSearch.trim().toLowerCase();
    let homeBase = hq
      ? this.returns.filter(r =>
          r.numeroRetour.toLowerCase().includes(hq) ||
          r.productNom.toLowerCase().includes(hq) ||
          r.clientNom.toLowerCase().includes(hq) ||
          r.raison.toLowerCase().includes(hq)
        )
      : this.returns;

    if (this.homeStatusFilter !== 'TOUS') {
      homeBase = homeBase.filter(r => r.etatTraitement === this.homeStatusFilter);
    }

    homeBase = [...homeBase].sort((a, b) => {
      const diff = new Date(a.dateCreation).getTime() - new Date(b.dateCreation).getTime();
      return this.homeSortDir === 'desc' ? -diff : diff;
    });

    this.recentReturns = homeBase.slice(0, 8);

    // ── Counts ─────────────────────────────────────────────────────────
    this.pendingCount = this.returns.filter(r =>
      r.etatTraitement === 'INITIE' || r.etatTraitement === 'EN_ATTENTE_QUALITE'
    ).length;
    this.approvedCount = this.returns.filter(r => r.etatTraitement === 'APPROUVE').length;
    this.rejectedCount = this.returns.filter(r => r.etatTraitement === 'REJETE').length;

    // Top returned products
    const rmap = new Map<number, any>();
    for (const r of this.returns || []) {
      const id = r.productId || 0;
      const name = r.productNom || 'Produit inconnu';
      const code = r.productCode || '';
      const imageUrl = productById.get(id)?.imageUrl || (code ? productByCode.get(code)?.imageUrl : undefined) || null;
      const e = rmap.get(id) || { productId: id, productName: name, productCode: code, imageUrl, returns: 0 };
      if (!e.imageUrl && imageUrl) e.imageUrl = imageUrl;
      e.returns += 1;
      rmap.set(id, e);
    }
    this.topReturnedProducts = Array.from(rmap.values()).sort((a, b) => b.returns - a.returns).slice(0, 3);

    // Top purchased products (if purchases loaded)
    if (this.allPurchases && this.allPurchases.length > 0) {
      const pmap = new Map<number, any>();
      for (const p of this.allPurchases) {
        const id = p.productId || p.product?.id || 0;
        const name = p.productName || p.product?.nom || p.productNom || 'Produit inconnu';
        const code = p.productCode || p.product?.code || '';
        const imageUrl = productById.get(id)?.imageUrl || (code ? productByCode.get(code)?.imageUrl : undefined) || null;
        const e = pmap.get(id) || { productId: id, productName: name, productCode: code, imageUrl, count: 0 };
        if (!e.imageUrl && imageUrl) e.imageUrl = imageUrl;
        e.count += 1;
        pmap.set(id, e);
      }
      this.topPurchasedProducts = Array.from(pmap.values()).sort((a, b) => b.count - a.count).slice(0, 3);
    }
  }

  private loadPurchasesForAnalytics(): void {
    this.http.get<any[]>('/api/purchases/all').subscribe({
      next: (p) => { this.allPurchases = p || []; this.updateComputedValues(); this.cdr.markForCheck(); },
      error: (err) => { this.allPurchases = []; console.error('Error loading purchases for analytics', err); this.cdr.markForCheck(); }
    });
  }

  private loadProducts(): void {
    this.productService.getAll().subscribe({
      next: (products: ProductDTO[]) => {
        this.productCatalog = products || [];
        this.updateComputedValues();
        this.cdr.markForCheck();
      },
      error: () => {
        this.productCatalog = [];
        this.updateComputedValues();
        this.cdr.markForCheck();
      }
    });
  }

  countByStatus(status: string): number {
    return this.returns.filter(r => r.etatTraitement === status).length;
  }

  isFinal(status: string): boolean {
    return status === 'APPROUVE' || status === 'REJETE';
  }

  // ── Navigation ─────────────────────────────────────────────────────────────
  goToReturns(): void {
    this.view = 'returns';
    this.cdr.markForCheck();
  }

  goToCalendar(): void {
    this.view = 'calendar';
    this.cdr.markForCheck();
  }

  setFilter(filter: string): void {
    this.statusFilter = filter;
    this.updateComputedValues();
    this.cdr.markForCheck();
  }

  setSearch(term: string): void {
    this.searchTerm = term;
    this.updateComputedValues();
    this.cdr.markForCheck();
  }

  toggleSort(): void {
    this.sortDir = this.sortDir === 'desc' ? 'asc' : 'desc';
    this.updateComputedValues();
    this.cdr.markForCheck();
  }

  setHomeSearch(term: string): void {
    this.homeSearch = term;
    this.updateComputedValues();
    this.cdr.markForCheck();
  }

  setHomeFilter(filter: string): void {
    this.homeStatusFilter = filter;
    this.updateComputedValues();
    this.cdr.markForCheck();
  }

  toggleHomeSort(): void {
    this.homeSortDir = this.homeSortDir === 'desc' ? 'asc' : 'desc';
    this.updateComputedValues();
    this.cdr.markForCheck();
  }

  goToReclamations(): void {
    this.view = 'reclamations';
    this.cdr.markForCheck();
  }

  setReclamationSearch(term: string): void {
    this.reclamationSearch = term;
    this.updateReclamationsComputed();
    this.cdr.markForCheck();
  }

  setReclamationFilter(filter: string): void {
    this.reclamationFilter = filter as any;
    this.updateReclamationsComputed();
    this.cdr.markForCheck();
  }

  reclamationStatusClass(status: string): string {
    switch (status) {
      case 'OUVERTE': return 'status-initie';
      case 'EN_COURS': return 'status-attente';
      case 'RESOLUE': return 'status-approuve';
      case 'FERMEE': return 'status-traite';
      default: return 'status-initie';
    }
  }

  reclamationStatusLabel(status: string): string {
    switch (status) {
      case 'OUVERTE': return 'Ouverte';
      case 'EN_COURS': return 'En cours';
      case 'RESOLUE': return 'Résolue';
      case 'FERMEE': return 'Fermée';
      default: return status;
    }
  }

  private updateReclamationsComputed(): void {
    const q = this.reclamationSearch.trim().toLowerCase();
    let list = q
      ? this.reclamations.filter(r =>
          r.clientNom.toLowerCase().includes(q) ||
          r.sujet.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
        )
      : [...this.reclamations];

    if (this.reclamationFilter !== 'TOUS') {
      list = list.filter(r => r.statut === this.reclamationFilter);
    }

    this.filteredReclamations = [...list].sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());
    this.reclamationsCount = this.reclamations.filter(r => r.statut === 'OUVERTE' || r.statut === 'EN_COURS').length;
  }

  // ── Data loading ───────────────────────────────────────────────────────────
  loadReturns(): void {
    this.loading = true;
    this.error = '';
    this.cdr.markForCheck();
    this.http.get<ProductReturnDTO[]>('/api/returns').subscribe({
      next: (data) => {
        this.returns = data || [];
        this.updateComputedValues();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des retours.';
        this.loading = false;
        console.error('Error loading returns:', err);
        this.cdr.markForCheck();
      }
    });
  }

  loadReclamations(): void {
    this.reclamationService.getAll().subscribe({
      next: (data) => {
        this.reclamations = data || [];
        this.updateReclamationsComputed();
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading reclamations:', err);
        this.reclamations = [];
        this.filteredReclamations = [];
        this.reclamationsCount = 0;
        this.cdr.markForCheck();
      }
    });
  }

  // Reclamation detail & actions (respond)
  selectedReclamation: ReclamationDTO | null = null;
  reclamationResponseText = '';
  reclamationActionLoading = false;
  reclamationActionMsg = '';

  openReclamationDetail(r: ReclamationDTO): void {
    this.selectedReclamation = r;
    this.reclamationResponseText = r.reponse || '';
    this.view = 'reclamation-detail' as any;
    this.reclamationActionMsg = '';
    this.cdr.markForCheck();
  }

  respondToReclamation(r: ReclamationDTO, statut: string): void {
    if (!r || !r.id) return;
    this.reclamationActionLoading = true;
    this.reclamationActionMsg = '';
    this.cdr.markForCheck();
    this.reclamationService.updateStatut(r.id, statut, this.reclamationResponseText || undefined).subscribe({
      next: (updated) => {
        // update local lists
        const idx = this.reclamations.findIndex(x => x.id === updated.id);
        if (idx !== -1) this.reclamations[idx] = updated as ReclamationDTO;
        this.updateReclamationsComputed();
        if (this.selectedReclamation && this.selectedReclamation.id === updated.id) {
          this.selectedReclamation = updated as ReclamationDTO;
          this.reclamationResponseText = updated.reponse || '';
        }
        this.reclamationActionLoading = false;
        this.reclamationActionMsg = '\u2705 Réponse enregistrée.';
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error updating reclamation:', err);
        this.reclamationActionLoading = false;
        this.reclamationActionMsg = '\u274c Erreur lors de la mise à jour.';
        this.cdr.markForCheck();
      }
    });
  }

  openDetail(ret: ProductReturnDTO): void {
    this.selectedReturn = ret;
    this.view = 'detail';
    this.actionMsg = '';
    this.ncMsg = '';
    this.ncDescription = '';
    this.ncGravite = '';
    this.ncMessageClient = '';
    this.loadNonConformities(ret.id);
    this.cdr.markForCheck();
  }

  loadNonConformities(retourId: number): void {
    this.loadingNC = true;
    this.nonConformities = [];
    this.cdr.markForCheck();
    this.http.get<NonConformityDTO[]>(`/api/nonconformities/retour/${retourId}`).subscribe({
      next: (data) => {
        this.nonConformities = data || [];
        this.loadingNC = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.nonConformities = [];
        this.loadingNC = false;
        console.error('Error loading non-conformities:', err);
        this.cdr.markForCheck();
      }
    });
  }

  // ── Actions ────────────────────────────────────────────────────────────────
  updateStatus(ret: ProductReturnDTO, status: string): void {
    this.actionLoading = true;
    this.actionMsg = '';
    this.cdr.markForCheck();
    this.http.put<ProductReturnDTO>(`/api/returns/${ret.id}/status?status=${status}`, {}).subscribe({
      next: (updated) => {
        const normalizedUpdated = {
          ...updated,
          etatTraitement: status as ProductReturnDTO['etatTraitement']
        };

        // Update in list
        const idx = this.returns.findIndex(r => r.id === ret.id);
        if (idx !== -1) {
          this.returns[idx] = normalizedUpdated;
        }
        // Update selected if open
        if (this.selectedReturn && this.selectedReturn.id === ret.id) {
          this.selectedReturn = normalizedUpdated;
        }
        // Recalculate computed values
        this.updateComputedValues();
        // Re-sync from backend so the dashboard updates immediately without a manual refresh.
        this.loadReturns();
        this.actionLoading = false;
        this.actionMsg = '✅ Statut mis à jour avec succès.';
        this.cdr.markForCheck();
        setTimeout(() => { 
          this.actionMsg = ''; 
          this.cdr.markForCheck();
        }, 3000);
      },
      error: (err) => {
        this.actionLoading = false;
        this.actionMsg = '❌ Erreur lors de la mise à jour du statut.';
        console.error('Error updating status:', err);
        this.cdr.markForCheck();
        setTimeout(() => { 
          this.actionMsg = ''; 
          this.cdr.markForCheck();
        }, 5000);
      }
    });
  }

  addNonConformity(): void {
    if (!this.selectedReturn || !this.ncDescription.trim() || !this.ncGravite || !this.ncMessageClient.trim()) return;
    this.ncLoading = true;
    this.ncMsg = '';
    this.cdr.markForCheck();
    const payload = {
      retourId: this.selectedReturn.id,
      description: this.ncDescription.trim(),
      gravite: this.ncGravite,
      messageClient: this.ncMessageClient.trim()
    };
    this.http.post<NonConformityDTO>('/api/nonconformities', payload).subscribe({
      next: (nc) => {
        this.nonConformities = [...this.nonConformities, nc];
        this.ncDescription = '';
        this.ncGravite = '';
        this.ncMessageClient = '';
        this.ncLoading = false;
        this.ncMsg = '✅ Non-conformité ajoutée avec succès.';
        this.cdr.markForCheck();
        setTimeout(() => { 
          this.ncMsg = ''; 
          this.cdr.markForCheck();
        }, 3000);
      },
      error: (err) => {
        this.ncLoading = false;
        this.ncMsg = '❌ Erreur lors de l\'ajout de la non-conformité.';
        console.error('Error adding non-conformity:', err);
        this.cdr.markForCheck();
        setTimeout(() => { 
          this.ncMsg = ''; 
          this.cdr.markForCheck();
        }, 5000);
      }
    });
  }

  // ── Auth ───────────────────────────────────────────────────────────────────
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  statusClass(status: string): string {
    switch (status) {
      case 'INITIE': return 'status-initie';
      case 'EN_ATTENTE_QUALITE': return 'status-attente';
      case 'APPROUVE': return 'status-approuve';
      case 'REJETE': return 'status-rejete';
      case 'TRAITE': return 'status-traite';
      default: return 'status-initie';
    }
  }

  statusLabel(status: string): string {
    switch (status) {
      case 'INITIE': return 'Initié';
      case 'EN_ATTENTE_QUALITE': return 'En attente qualité';
      case 'APPROUVE': return 'Approuvé';
      case 'REJETE': return 'Rejeté';
      case 'TRAITE': return 'Traité';
      default: return status;
    }
  }

  graviteClass(gravite: string): string {
    switch (gravite) {
      case 'BASSE': return 'gravite-basse';
      case 'MOYENNE': return 'gravite-moyenne';
      case 'HAUTE': return 'gravite-haute';
      case 'CRITIQUE': return 'gravite-critique';
      default: return 'gravite-basse';
    }
  }

  // ── Calendar ────────────────────────────────────────────────────────────────
  calCurrentDate = new Date();
  calSelectedDate: string | null = null;
  calDays: any[] = [];
  calWeekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  calEvents: any[] = [];
  calModalVisible = false;
  calNewEvent: any = null;

  get calMonthYear(): string {
    return this.calCurrentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  }

  private toLocalDateStr(year: number, month: number, day: number): string {
    const d = new Date(year, month, day);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  generateCalendar(): void {
    const year = this.calCurrentDate.getFullYear();
    const month = this.calCurrentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    const firstDayOfWeek = (firstDay.getDay() + 6) % 7;
    const daysInMonth = lastDay.getDate();
    const daysInPrevMonth = prevLastDay.getDate();
    const today = this.toLocalDateStr(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());

    this.calDays = [];
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const date = this.toLocalDateStr(year, month - 1, day);
      this.calDays.push({ day, date, currentMonth: false, isToday: false, events: this.getCalEvents(date) });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const date = this.toLocalDateStr(year, month, day);
      this.calDays.push({ day, date, currentMonth: true, isToday: date === today, events: this.getCalEvents(date) });
    }
    const remaining = 42 - this.calDays.length;
    for (let day = 1; day <= remaining; day++) {
      const date = this.toLocalDateStr(year, month + 1, day);
      this.calDays.push({ day, date, currentMonth: false, isToday: false, events: this.getCalEvents(date) });
    }
    this.cdr.markForCheck();
  }

  calPrevMonth(): void {
    this.calCurrentDate = new Date(this.calCurrentDate.getFullYear(), this.calCurrentDate.getMonth() - 1);
    this.generateCalendar();
  }

  calNextMonth(): void {
    this.calCurrentDate = new Date(this.calCurrentDate.getFullYear(), this.calCurrentDate.getMonth() + 1);
    this.generateCalendar();
  }

  calSelectDate(date: string): void {
    this.calSelectedDate = date;
    this.cdr.markForCheck();
  }

  getCalEvents(date: string): any[] {
    return this.calEvents.filter(e => e.date === date);
  }

  formatCalDate(dateStr: string | null): string {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return `${day} ${months[month - 1]} ${year}`;
  }

  loadCalendarEvents(): void {
    if (!this.currentUser) return;
    this.calendarEventService.getUserEvents(this.currentUser.id).subscribe({
      next: (evts) => {
        this.calEvents = evts.map(e => ({ id: e.id, date: e.date, time: e.time, title: e.title, description: e.description }));
        this.generateCalendar();
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  openCalendarModal(): void {
    const now = new Date();
    const todayStr = this.toLocalDateStr(now.getFullYear(), now.getMonth(), now.getDate());
    this.calNewEvent = { date: this.calSelectedDate || todayStr, time: '09:00', title: '', description: '' };
    this.calModalVisible = true;
    this.cdr.markForCheck();
  }

  closeCalendarModal(): void {
    this.calModalVisible = false;
    this.calNewEvent = null;
    this.cdr.markForCheck();
  }

  saveCalEvent(): void {
    if (!this.calNewEvent?.title?.trim() || !this.currentUser) {
      return;
    }
    this.calendarEventService.create(
      this.currentUser.id,
      this.calNewEvent.title.trim(),
      this.calNewEvent.description?.trim() || '',
      this.calNewEvent.date,
      this.calNewEvent.time || '09:00'
    ).subscribe({
      next: (saved) => {
        this.calEvents = [...this.calEvents, { id: saved.id, date: saved.date, time: saved.time, title: saved.title, description: saved.description }];
        this.calModalVisible = false;
        this.calNewEvent = null;
        this.generateCalendar();
        this.cdr.markForCheck();
      },
      error: () => alert('Erreur lors de la sauvegarde')
    });
  }

  deleteCalEvent(eventId: number): void {
    if (!confirm('Supprimer cet événement ?')) return;
    this.calendarEventService.delete(eventId).subscribe({
      next: () => {
        this.calEvents = this.calEvents.filter(e => e.id !== eventId);
        this.generateCalendar();
        this.cdr.markForCheck();
      },
      error: () => alert('Erreur lors de la suppression')
    });
  }
}
