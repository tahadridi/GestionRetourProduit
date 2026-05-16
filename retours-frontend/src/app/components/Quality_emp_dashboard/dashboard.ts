import { Component, OnInit, NgZone, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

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
  imageRetourUrl?: string;
  dateCreation: string;
  dateDernierTraitement?: string;
}

interface NonConformityDTO {
  id: number;
  retourId: number;
  description: string;
  gravite: 'BASSE' | 'MOYENNE' | 'HAUTE' | 'CRITIQUE';
  dateCreation: string;
}

type ActiveView = 'home' | 'returns' | 'detail';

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
        <button class="btn-primary" (click)="loadReturns()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-.08-4.43"/></svg>
          Actualiser
        </button>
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
              <button class="btn-primary" (click)="addNonConformity()" [disabled]="ncLoading || !ncDescription || !ncGravite">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                {{ ncLoading ? 'Enregistrement...' : 'Ajouter' }}
              </button>
              <div *ngIf="ncMsg" class="action-msg" [class.action-msg-ok]="ncMsg.startsWith('✅')">{{ ncMsg }}</div>
            </div>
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
      font-family: 'DM Sans', 'Segoe UI', system-ui, sans-serif;
      background: #F0F4FF;
      min-height: 100vh;
    }

    /* ── Shell ──────────────────────────────────────────────────────── */
    .app-shell {
      display: flex;
      min-height: 100vh;
    }

    /* ── Sidebar ────────────────────────────────────────────────────── */
    .sidebar {
      width: 230px;
      min-width: 230px;
      background: #1E3A5F;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 1.5rem 1.25rem 1.25rem;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .brand-icon {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: #3B82F6;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      flex-shrink: 0;
    }
    .brand-name {
      font-size: 15px;
      font-weight: 700;
      color: #fff;
      letter-spacing: -0.3px;
    }
    .sidebar-nav {
      flex: 1;
      padding: 1rem 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0.65rem 0.85rem;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 500;
      color: rgba(255,255,255,0.55);
      background: none;
      border: none;
      cursor: pointer;
      text-align: left;
      transition: all 0.15s;
    }
    .nav-item:hover { background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.9); }
    .nav-item.active { background: rgba(59,130,246,0.25); color: #93C5FD; }
    .nav-badge {
      margin-left: auto;
      background: #EF4444;
      color: white;
      font-size: 11px;
      font-weight: 700;
      padding: 1px 7px;
      border-radius: 20px;
      min-width: 20px;
      text-align: center;
    }
    .sidebar-footer {
      padding: 1rem 0.75rem 1.25rem;
      border-top: 1px solid rgba(255,255,255,0.08);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .user-chip {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .user-avatar {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: #3B82F6;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      color: white;
      flex-shrink: 0;
    }
    .user-info { display: flex; flex-direction: column; gap: 1px; }
    .user-name { font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.9); }
    .user-role { font-size: 11px; color: rgba(255,255,255,0.4); }
    .logout-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0.5rem 0.85rem;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      color: rgba(255,255,255,0.45);
      background: none;
      border: none;
      cursor: pointer;
      transition: all 0.15s;
      width: 100%;
    }
    .logout-btn:hover { background: rgba(239,68,68,0.15); color: #FCA5A5; }

    /* ── Main ───────────────────────────────────────────────────────── */
    .main {
      flex: 1;
      overflow-y: auto;
      padding: 2rem 2.5rem;
      min-height: 100vh;
    }

    /* ── Loading ────────────────────────────────────────────────────── */
    .loading-overlay {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      gap: 1rem;
      color: #6B7280;
    }
    .spinner {
      width: 36px;
      height: 36px;
      border: 3px solid #DBEAFE;
      border-top-color: #3B82F6;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    .spinner-sm {
      width: 18px;
      height: 18px;
      border: 2px solid #DBEAFE;
      border-top-color: #3B82F6;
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
      margin-bottom: 2rem;
      gap: 1rem;
    }
    .page-header h1 {
      font-size: 22px;
      font-weight: 700;
      color: #111827;
      letter-spacing: -0.4px;
      margin: 0 0 4px;
    }
    .page-sub { font-size: 13.5px; color: #6B7280; margin: 0; }

    /* ── Buttons ────────────────────────────────────────────────────── */
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 0.55rem 1.1rem;
      background: #3B82F6;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s;
    }
    .btn-primary:hover { background: #2563EB; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0.5rem 1rem;
      background: white;
      color: #374151;
      border: 1px solid #E5E7EB;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s;
    }
    .back-btn:hover { border-color: #3B82F6; color: #3B82F6; }

    /* ── KPI row ────────────────────────────────────────────────────── */
    .kpi-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
      margin-bottom: 1.75rem;
    }
    .kpi-card {
      background: white;
      border-radius: 14px;
      border: 1px solid #E5E7EB;
      padding: 1.2rem 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    }
    .kpi-icon {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .kpi-icon-blue { background: #DBEAFE; color: #3B82F6; }
    .kpi-icon-orange { background: #FEF3C7; color: #D97706; }
    .kpi-icon-green { background: #D1FAE5; color: #059669; }
    .kpi-icon-red { background: #FEE2E2; color: #DC2626; }
    .kpi-body { display: flex; flex-direction: column; gap: 2px; }
    .kpi-value {
      font-size: 26px;
      font-weight: 700;
      color: #111827;
      line-height: 1;
    }
    .kpi-value.kpi-warn { color: #D97706; }
    .kpi-value.kpi-ok { color: #059669; }
    .kpi-value.kpi-danger { color: #DC2626; }
    .kpi-label { font-size: 12px; color: #9CA3AF; font-weight: 500; }

    /* ── Quick actions ──────────────────────────────────────────────── */
    .quick-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 2rem;
    }
    .action-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      background: white;
      border: 1px solid #E5E7EB;
      border-radius: 14px;
      padding: 1.1rem 1.25rem;
      cursor: pointer;
      text-align: left;
      transition: all 0.15s;
    }
    .action-card:hover {
      border-color: #BFDBFE;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59,130,246,0.08);
    }
    .action-card.accent { border-color: #BFDBFE; background: #EFF6FF; }
    .action-card.accent:hover { border-color: #3B82F6; }
    .action-icon {
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: #EFF6FF;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: #3B82F6;
    }
    .action-card.accent .action-icon { background: #DBEAFE; }
    .action-text { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .action-text strong { font-size: 14px; font-weight: 600; color: #111827; }
    .action-text span { font-size: 12.5px; color: #6B7280; }
    .action-arrow { color: #D1D5DB; flex-shrink: 0; }

    /* ── Recent section ─────────────────────────────────────────────── */
    .recent-section { }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }
    .section-head h2 { font-size: 16px; font-weight: 600; color: #111827; margin: 0; }
    .link-btn {
      font-size: 13px;
      color: #3B82F6;
      background: none;
      border: none;
      cursor: pointer;
      font-weight: 500;
    }
    .link-btn:hover { text-decoration: underline; }

    /* Recent toolbar */
    .recent-toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 0.85rem;
      flex-wrap: wrap;
    }
    .search-wrap-sm {
      display: flex;
      align-items: center;
      gap: 7px;
      background: white;
      border: 1.5px solid #E5E7EB;
      border-radius: 9px;
      padding: 0.5rem 0.85rem;
      flex: 1;
      min-width: 180px;
      max-width: 300px;
    }
    .search-wrap-sm svg { color: #9CA3AF; flex-shrink: 0; }
    .search-wrap-sm input { border: none; outline: none; font-size: 13px; font-family: inherit; color: #111827; width: 100%; background: transparent; }
    .filter-select {
      padding: 0.5rem 0.75rem;
      border: 1.5px solid #E5E7EB;
      border-radius: 9px;
      font-size: 13px;
      font-family: inherit;
      color: #374151;
      background: white;
      cursor: pointer;
      outline: none;
    }
    .filter-select:focus { border-color: #3B82F6; }
    .sort-btn-sm {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 0.5rem 0.85rem;
      background: white;
      border: 1.5px solid #E5E7EB;
      border-radius: 9px;
      font-size: 12.5px;
      font-weight: 500;
      color: #374151;
      cursor: pointer;
      transition: all 0.15s;
      white-space: nowrap;
    }
    .sort-btn-sm:hover { border-color: #3B82F6; color: #3B82F6; }

    /* ── Tables ─────────────────────────────────────────────────────── */
    .recent-table, .returns-table {
      background: white;
      border-radius: 14px;
      border: 1px solid #E5E7EB;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    }
    .history-table { opacity: 0.85; }
    .history-row { background: #FAFAFA; }
    .history-row:hover { background: #F0F7FF !important; }

    .recent-table-head, .table-head {
      display: grid;
      padding: 0.75rem 1.25rem;
      background: #F9FAFB;
      border-bottom: 1px solid #E5E7EB;
      font-size: 11.5px;
      font-weight: 600;
      color: #6B7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .recent-table-head { grid-template-columns: 1.5fr 2fr 2fr 1.5fr 1.2fr; }
    .table-head { grid-template-columns: 1.4fr 1.6fr 1.2fr 2fr 1.4fr 1fr 1fr; }
    .recent-table-row, .table-row {
      display: grid;
      padding: 0.85rem 1.25rem;
      border-bottom: 1px solid #F3F4F6;
      font-size: 13.5px;
      color: #374151;
      align-items: center;
      cursor: pointer;
      transition: background 0.1s;
    }
    .recent-table-row { grid-template-columns: 1.5fr 2fr 2fr 1.5fr 1.2fr; }
    .table-row { grid-template-columns: 1.4fr 1.6fr 1.2fr 2fr 1.4fr 1fr 1fr; }
    .recent-table-row:last-child, .table-row:last-child { border-bottom: none; }
    .recent-table-row:hover, .table-row:hover { background: #F0F7FF; }
    .td-mono { font-family: 'Courier New', monospace; font-size: 11.5px; color: #6B7280; }
    .td-product { font-weight: 600; color: #111827; }
    .td-client { color: #374151; }
    .td-raison { color: #6B7280; font-size: 13px; }
    .td-date { color: #9CA3AF; font-size: 12.5px; }
    .td-actions { display: flex; gap: 6px; align-items: center; }

    /* ── Returns toolbar ────────────────────────────────────────────── */
    .returns-toolbar {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 1.25rem;
      flex-wrap: wrap;
    }
    .search-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      background: white;
      border: 1.5px solid #E5E7EB;
      border-radius: 10px;
      padding: 0.6rem 1rem;
      flex: 1;
      min-width: 260px;
      max-width: 440px;
    }
    .search-wrap svg { color: #9CA3AF; flex-shrink: 0; }
    .search-wrap input { border: none; outline: none; font-size: 13.5px; font-family: inherit; color: #111827; width: 100%; background: transparent; }
    .sort-btn {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 0.6rem 1rem;
      background: white;
      border: 1.5px solid #E5E7EB;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 500;
      color: #374151;
      cursor: pointer;
      transition: all 0.15s;
      white-space: nowrap;
    }
    .sort-btn:hover { border-color: #3B82F6; color: #3B82F6; }

    /* ── Section blocks ─────────────────────────────────────────────── */
    .section-block { }
    .section-block-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.75rem;
    }
    .section-block-head.clickable { cursor: pointer; }
    .section-block-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;
      color: #111827;
    }
    .section-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .active-dot { background: #F59E0B; }
    .history-dot { background: #9CA3AF; }
    .section-count {
      background: #F3F4F6;
      color: #6B7280;
      font-size: 11.5px;
      font-weight: 700;
      padding: 1px 8px;
      border-radius: 20px;
    }
    .collapse-btn {
      display: flex;
      align-items: center;
      gap: 5px;
      background: none;
      border: 1px solid #E5E7EB;
      border-radius: 8px;
      padding: 0.35rem 0.75rem;
      font-size: 12.5px;
      font-weight: 500;
      color: #6B7280;
      cursor: pointer;
      transition: all 0.15s;
    }
    .collapse-btn:hover { border-color: #3B82F6; color: #3B82F6; }
    .empty-state-sm {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 1.25rem 1.5rem;
      background: white;
      border: 1px solid #E5E7EB;
      border-radius: 14px;
      color: #9CA3AF;
      font-size: 13.5px;
    }

    /* ── Icon buttons ───────────────────────────────────────────────── */
    .icon-btn {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s;
    }
    .icon-btn.green { background: #D1FAE5; color: #059669; }
    .icon-btn.green:hover:not(:disabled) { background: #059669; color: white; }
    .icon-btn.red { background: #FEE2E2; color: #DC2626; }
    .icon-btn.red:hover:not(:disabled) { background: #DC2626; color: white; }
    .icon-btn.blue { background: #DBEAFE; color: #3B82F6; }
    .icon-btn.blue:hover:not(:disabled) { background: #3B82F6; color: white; }
    .icon-btn:disabled, .icon-btn.locked {
      opacity: 0.35;
      cursor: not-allowed;
      pointer-events: none;
    }

    /* ── Status badges ──────────────────────────────────────────────── */
    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 11.5px;
      font-weight: 600;
      white-space: nowrap;
    }
    .status-badge.lg { font-size: 13px; padding: 5px 14px; }
    .status-initie { background: #F3F4F6; color: #6B7280; }
    .status-attente { background: #FEF3C7; color: #D97706; }
    .status-approuve { background: #D1FAE5; color: #059669; }
    .status-rejete { background: #FEE2E2; color: #DC2626; }
    .status-traite { background: #DBEAFE; color: #3B82F6; }

    /* ── Gravite badges ─────────────────────────────────────────────── */
    .gravite-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 9px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.3px;
    }
    .gravite-basse { background: #D1FAE5; color: #059669; }
    .gravite-moyenne { background: #FEF3C7; color: #D97706; }
    .gravite-haute { background: #FEE2E2; color: #DC2626; }
    .gravite-critique { background: #7F1D1D; color: #FCA5A5; }

    /* ── Filter tabs ────────────────────────────────────────────────── */
    .filter-tabs {
      display: flex;
      gap: 4px;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .tab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0.45rem 0.9rem;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      color: #6B7280;
      background: white;
      border: 1px solid #E5E7EB;
      cursor: pointer;
      transition: all 0.15s;
    }
    .tab:hover { border-color: #BFDBFE; color: #3B82F6; }
    .tab.active { background: #3B82F6; color: white; border-color: #3B82F6; }
    .tab-count {
      background: rgba(0,0,0,0.1);
      border-radius: 20px;
      padding: 0 6px;
      font-size: 11px;
      font-weight: 700;
    }
    .tab.active .tab-count { background: rgba(255,255,255,0.25); }

    /* ── Error banner ───────────────────────────────────────────────── */
    .error-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0.85rem 1.1rem;
      background: #FEF2F2;
      border: 1px solid #FECACA;
      border-radius: 10px;
      color: #DC2626;
      font-size: 13.5px;
      margin-bottom: 1rem;
    }

    /* ── Empty state ────────────────────────────────────────────────── */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      color: #9CA3AF;
      gap: 0.75rem;
      background: white;
      border-radius: 14px;
      border: 1px solid #E5E7EB;
    }
    .empty-state p { font-size: 14px; margin: 0; }

    /* ── Detail layout ──────────────────────────────────────────────── */
    .detail-layout {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .detail-main { display: flex; flex-direction: column; gap: 1.25rem; }
    .detail-header-right { display: flex; align-items: center; gap: 10px; }

    /* ── Detail card ────────────────────────────────────────────────── */
    .detail-card {
      background: white;
      border-radius: 14px;
      border: 1px solid #E5E7EB;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    }
    .detail-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 1.25rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid #F3F4F6;
    }

    /* ── Info grid ──────────────────────────────────────────────────── */
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .info-row {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .info-row.full { grid-column: 1 / -1; }
    .info-label { font-size: 11.5px; font-weight: 600; color: #9CA3AF; text-transform: uppercase; letter-spacing: 0.4px; }
    .info-val { font-size: 14px; color: #111827; font-weight: 500; }
    .mono { font-family: 'Courier New', monospace; font-size: 13px; }
    .code-chip {
      display: inline-block;
      background: #F3F4F6;
      color: #6B7280;
      font-size: 11px;
      padding: 1px 7px;
      border-radius: 4px;
      margin-left: 6px;
      font-family: monospace;
    }

    /* ── Return image ───────────────────────────────────────────────── */
    .detail-image-section {
      margin-top: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .return-img {
      max-width: 320px;
      max-height: 240px;
      border-radius: 10px;
      border: 1px solid #E5E7EB;
      object-fit: cover;
    }

    /* ── Action buttons ─────────────────────────────────────────────── */
    .action-buttons {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .btn-action {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 0.6rem 1.25rem;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 600;
      border: none;
      cursor: pointer;
      transition: all 0.15s;
    }
    .btn-action:disabled { opacity: 0.35; cursor: not-allowed; }
    .btn-action.green { background: #D1FAE5; color: #059669; }
    .btn-action.green:hover:not(:disabled) { background: #059669; color: white; }
    .btn-action.red { background: #FEE2E2; color: #DC2626; }
    .btn-action.red:hover:not(:disabled) { background: #DC2626; color: white; }
    .btn-action.orange { background: #FEF3C7; color: #D97706; }
    .btn-action.orange:hover:not(:disabled) { background: #D97706; color: white; }

    /* Final status notice */
    .final-notice {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0.65rem 1rem;
      background: #F9FAFB;
      border: 1px solid #E5E7EB;
      border-radius: 8px;
      font-size: 13px;
      color: #6B7280;
      margin-bottom: 0.75rem;
    }
    .final-notice strong { color: #374151; }
    .action-msg {
      margin-top: 0.75rem;
      padding: 0.6rem 1rem;
      border-radius: 8px;
      font-size: 13px;
      background: #FEF2F2;
      color: #DC2626;
      border: 1px solid #FECACA;
    }
    .action-msg.action-msg-ok {
      background: #F0FDF4;
      color: #059669;
      border-color: #BBF7D0;
    }

    /* ── Non-conformities ───────────────────────────────────────────── */
    .nc-loading {
      display: flex;
      align-items: center;
      color: #6B7280;
      font-size: 13.5px;
      padding: 0.5rem 0;
    }
    .nc-empty {
      color: #9CA3AF;
      font-size: 13.5px;
      padding: 0.5rem 0;
      font-style: italic;
    }
    .nc-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 1.5rem;
    }
    .nc-item {
      background: #F9FAFB;
      border: 1px solid #E5E7EB;
      border-radius: 10px;
      padding: 0.85rem 1rem;
    }
    .nc-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    .nc-date { font-size: 11.5px; color: #9CA3AF; }
    .nc-desc { font-size: 13.5px; color: #374151; margin: 0; line-height: 1.5; }
    .nc-form {
      border-top: 1px solid #F3F4F6;
      padding-top: 1.25rem;
      margin-top: 1rem;
    }
    .nc-form-title {
      font-size: 13.5px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 1rem;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin-bottom: 1rem;
    }
    .field label {
      font-size: 12.5px;
      font-weight: 600;
      color: #374151;
    }
    .req { color: #EF4444; }
    .textarea-field, .select-field {
      padding: 0.6rem 0.85rem;
      border: 1px solid #D1D5DB;
      border-radius: 8px;
      font-size: 13.5px;
      color: #111827;
      background: white;
      font-family: inherit;
      transition: border-color 0.15s;
      resize: vertical;
    }
    .textarea-field:focus, .select-field:focus {
      outline: none;
      border-color: #3B82F6;
      box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
    }
  `]
})
export class ReturnsListComponent implements OnInit {
  // ── State ──────────────────────────────────────────────────────────────────
  view: ActiveView = 'home';
  currentUser: any = null;
  loading = false;
  error = '';

  returns: ProductReturnDTO[] = [];
  statusFilter = 'TOUS';
  searchTerm = '';
  sortDir: 'desc' | 'asc' = 'desc';
  historyExpanded = false;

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

  selectedReturn: ProductReturnDTO | null = null;
  actionLoading = false;
  actionMsg = '';

  nonConformities: NonConformityDTO[] = [];
  loadingNC = false;
  ncDescription = '';
  ncGravite = '';
  ncLoading = false;
  ncMsg = '';


  // ── Constructor ────────────────────────────────────────────────────────────
  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private router: Router,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadReturns();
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

  openDetail(ret: ProductReturnDTO): void {
    this.selectedReturn = ret;
    this.view = 'detail';
    this.actionMsg = '';
    this.ncMsg = '';
    this.ncDescription = '';
    this.ncGravite = '';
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
        // Update in list
        const idx = this.returns.findIndex(r => r.id === ret.id);
        if (idx !== -1) {
          this.returns[idx] = updated;
        }
        // Update selected if open
        if (this.selectedReturn && this.selectedReturn.id === ret.id) {
          this.selectedReturn = updated;
        }
        // Recalculate computed values
        this.updateComputedValues();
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
    if (!this.selectedReturn || !this.ncDescription.trim() || !this.ncGravite) return;
    this.ncLoading = true;
    this.ncMsg = '';
    this.cdr.markForCheck();
    const payload = {
      retourId: this.selectedReturn.id,
      description: this.ncDescription.trim(),
      gravite: this.ncGravite
    };
    this.http.post<NonConformityDTO>('/api/nonconformities', payload).subscribe({
      next: (nc) => {
        this.nonConformities = [...this.nonConformities, nc];
        this.ncDescription = '';
        this.ncGravite = '';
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
}
