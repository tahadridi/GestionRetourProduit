import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { User } from '../../models';
import { ProductApiService, ProductDTO } from '../../services/product-api.service';
import { UploadService } from '../../services/upload.service';
import { ReturnsService } from '../../services/returns.service';
import { SaleOrderService } from '../../services/sale-order.service';

// ── Types ─────────────────────────────────────────────────────────────────────
interface UserProduct {
  id: number;
  productId: number;
  productName: string;
  productCode: string;
  serial?: string;
  dateAcquired: string;
}

interface RetourProduit {
  id: number;
  userProductId: number;
  productName: string;
  description: string;
  photoUrl?: string;
  date: string;
  etat: 'EN_ATTENTE' | 'EN_COURS' | 'VALIDE' | 'REJETE';
  decision?: string;
  history?: { date: string; action: string }[];
}

type ActiveView = 'home' | 'mes-produits' | 'mes-retours' | 'detail-retour';
type ActiveModal = null | 'acquérir' | 'créer-retour';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, HttpClientModule],
  template: `
<div class="app-shell">

  <!-- ── Sidebar ─────────────────────────────────────────────────────── -->
  <aside class="sidebar">
    <div class="sidebar-brand">
      <span class="brand-dot"></span>
      <span class="brand-name">RetourPro</span>
    </div>

    <nav class="sidebar-nav">
      <button class="nav-item" [class.active]="view === 'home'" (click)="view = 'home'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        Tableau de bord
      </button>
      <button class="nav-item" [class.active]="view === 'mes-produits'" (click)="view = 'mes-produits'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        Mes produits
        <span class="nav-badge">{{ userProducts.length }}</span>
      </button>
      <button class="nav-item" [class.active]="view === 'mes-retours'" (click)="view = 'mes-retours'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
        Mes retours
        <span class="nav-badge" *ngIf="pendingCount > 0">{{ pendingCount }}</span>
      </button>
    </nav>

    <div class="sidebar-footer">
      <div class="user-chip" *ngIf="currentUser">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-info">
          <span class="user-name">{{ currentUser.nom }}</span>
          <span class="user-role">Client</span>
        </div>
      </div>
    </div>
  </aside>

  <!-- ── Main ────────────────────────────────────────────────────────── -->
  <main class="main">

    <!-- ═══ HOME ══════════════════════════════════════════════════════ -->
    <div *ngIf="view === 'home'" class="page-home">
      <header class="page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p class="page-sub">Bon retour{{ currentUser ? ', ' + currentUser.nom : '' }}</p>
        </div>
      </header>

      <div class="kpi-row">
        <div class="kpi-card">
          <span class="kpi-value">{{ userProducts.length }}</span>
          <span class="kpi-label">Produits enregistrés</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-value">{{ retours.length }}</span>
          <span class="kpi-label">Total retours</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-value kpi-warn">{{ pendingCount }}</span>
          <span class="kpi-label">En attente</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-value kpi-ok">{{ validatedCount }}</span>
          <span class="kpi-label">Validés</span>
        </div>
      </div>

      <div class="action-grid">
        <button class="action-card accent" (click)="openModal('acquérir')">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          </div>
          <div class="action-text">
            <strong>Acquérir un produit</strong>
            <span>Enregistrez un produit sous votre compte</span>
          </div>
          <svg class="action-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>

        <button class="action-card" (click)="view = 'mes-produits'">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
          </div>
          <div class="action-text">
            <strong>Voir mes produits</strong>
            <span>{{ userProducts.length }} produit(s) enregistré(s)</span>
          </div>
          <svg class="action-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>

        <button class="action-card" (click)="openModal('créer-retour')">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
          </div>
          <div class="action-text">
            <strong>Créer un retour</strong>
            <span>Déclarez un retour sur un de vos produits</span>
          </div>
          <svg class="action-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>

        <button class="action-card" (click)="view = 'mes-retours'">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          </div>
          <div class="action-text">
            <strong>Suivre mes retours</strong>
            <span>{{ pendingCount }} en attente · {{ validatedCount }} validé(s)</span>
          </div>
          <svg class="action-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>

      <!-- Recent returns preview -->
      <section *ngIf="retours.length > 0" class="recent-section">
        <div class="section-head">
          <h2>Retours récents</h2>
          <button class="link-btn" (click)="view = 'mes-retours'">Voir tout →</button>
        </div>
        <div class="retour-list">
          <div class="retour-row" *ngFor="let r of retours.slice(0, 3)" (click)="openDetail(r)">
            <div class="retour-product">{{ r.productName }}</div>
            <div class="retour-desc">{{ r.description | slice:0:60 }}{{ r.description.length > 60 ? '…' : '' }}</div>
            <div class="retour-date">{{ r.date | date:'dd/MM/yyyy' }}</div>
            <span class="status-badge" [ngClass]="etatClass(r.etat)">{{ etatLabel(r.etat) }}</span>
          </div>
        </div>
      </section>
    </div>

    <!-- ═══ MES PRODUITS ══════════════════════════════════════════════ -->
    <div *ngIf="view === 'mes-produits'" class="page-products">
      <header class="page-header">
        <div>
          <h1>Mes produits</h1>
          <p class="page-sub">{{ userProducts.length }} produit(s) enregistré(s) sous votre compte</p>
        </div>
        <button class="btn-primary" (click)="openModal('acquérir')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Acquérir un produit
        </button>
      </header>

      <div *ngIf="userProducts.length === 0" class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        <p>Aucun produit enregistré</p>
        <button class="btn-primary" (click)="openModal('acquérir')">Acquérir mon premier produit</button>
      </div>

      <div class="product-grid" *ngIf="userProducts.length > 0">
        <div class="product-card" *ngFor="let p of userProducts">
          <div class="product-card-top">
            <div class="product-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
            </div>
            <div>
              <div class="product-name">{{ p.productName }}</div>
              <div class="product-code">{{ p.productCode }}</div>
            </div>
          </div>
          <div class="product-meta">
            <div class="meta-row" *ngIf="p.serial">
              <span class="meta-label">Numéro de série</span>
              <span class="meta-val mono">{{ p.serial }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">Date d'enregistrement</span>
              <span class="meta-val">{{ p.dateAcquired | date:'dd MMM yyyy' }}</span>
            </div>
          </div>
          <button class="btn-return" (click)="openReturnFromProduct(p)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
            Créer un retour
          </button>
        </div>
      </div>
    </div>

    <!-- ═══ MES RETOURS ════════════════════════════════════════════════ -->
    <div *ngIf="view === 'mes-retours'" class="page-retours">
      <header class="page-header">
        <div>
          <h1>Mes retours</h1>
          <p class="page-sub">Suivez l'état de toutes vos demandes</p>
        </div>
        <button class="btn-primary" (click)="openModal('créer-retour')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nouveau retour
        </button>
      </header>

      <!-- Filter tabs -->
      <div class="filter-tabs">
        <button class="tab" [class.active]="retourFilter === 'TOUS'" (click)="retourFilter = 'TOUS'">Tous <span>{{ retours.length }}</span></button>
        <button class="tab" [class.active]="retourFilter === 'EN_ATTENTE'" (click)="retourFilter = 'EN_ATTENTE'">En attente <span>{{ countByEtat('EN_ATTENTE') }}</span></button>
        <button class="tab" [class.active]="retourFilter === 'EN_COURS'" (click)="retourFilter = 'EN_COURS'">En cours <span>{{ countByEtat('EN_COURS') }}</span></button>
        <button class="tab" [class.active]="retourFilter === 'VALIDE'" (click)="retourFilter = 'VALIDE'">Validés <span>{{ countByEtat('VALIDE') }}</span></button>
        <button class="tab" [class.active]="retourFilter === 'REJETE'" (click)="retourFilter = 'REJETE'">Rejetés <span>{{ countByEtat('REJETE') }}</span></button>
      </div>

      <div *ngIf="filteredRetours.length === 0" class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
        <p>Aucun retour dans cette catégorie</p>
      </div>

      <div class="retour-table" *ngIf="filteredRetours.length > 0">
        <div class="table-head">
          <span>Produit</span>
          <span>Raison</span>
          <span>Date</span>
          <span>État</span>
          <span></span>
        </div>
        <div class="table-row" *ngFor="let r of filteredRetours" (click)="openDetail(r)">
          <span class="td-product">{{ r.productName }}</span>
          <span class="td-desc">{{ r.description | slice:0:50 }}{{ r.description.length > 50 ? '…' : '' }}</span>
          <span class="td-date">{{ r.date | date:'dd/MM/yy' }}</span>
          <span class="status-badge" [ngClass]="etatClass(r.etat)">{{ etatLabel(r.etat) }}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="row-arrow"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
    </div>

    <!-- ═══ DÉTAIL RETOUR ════════════════════════════════════════════ -->
    <div *ngIf="view === 'detail-retour' && selectedRetour" class="page-detail">
      <header class="page-header">
        <button class="back-btn" (click)="view = 'mes-retours'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          Retour à la liste
        </button>
      </header>

      <div class="detail-layout">
        <div class="detail-main">
          <div class="detail-card">
            <div class="detail-card-head">
              <div>
                <h2>{{ selectedRetour.productName }}</h2>
                <span class="status-badge lg" [ngClass]="etatClass(selectedRetour.etat)">{{ etatLabel(selectedRetour.etat) }}</span>
              </div>
              <div class="detail-date">{{ selectedRetour.date | date:'dd MMMM yyyy' }}</div>
            </div>

            <div class="detail-section">
              <h3>Description</h3>
              <p>{{ selectedRetour.description }}</p>
            </div>

            <div class="detail-section" *ngIf="selectedRetour.decision">
              <h3>Décision qualité</h3>
              <div class="decision-box">{{ selectedRetour.decision }}</div>
            </div>

            <div class="detail-section" *ngIf="selectedRetour.photoUrl">
              <h3>Photo fournie</h3>
              <img [src]="selectedRetour.photoUrl" alt="Preuve retour" class="proof-img" />
            </div>
          </div>
        </div>

        <div class="detail-aside">
          <div class="detail-card">
            <h3>Historique</h3>
            <div class="timeline" *ngIf="selectedRetour.history && selectedRetour.history.length > 0">
              <div class="timeline-item" *ngFor="let h of selectedRetour.history">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <div class="timeline-action">{{ h.action }}</div>
                  <div class="timeline-date">{{ h.date | date:'dd/MM/yyyy HH:mm' }}</div>
                </div>
              </div>
            </div>
            <div *ngIf="!selectedRetour.history || selectedRetour.history.length === 0" class="empty-timeline">
              Aucun historique disponible
            </div>
          </div>
        </div>
      </div>
    </div>

  </main>
</div>

<!-- ══════════════════════════════════════════════════════════════════════
     MODAL : Acquérir un produit
═══════════════════════════════════════════════════════════════════════ -->
<div *ngIf="activeModal === 'acquérir'" class="overlay" (click)="closeModal()">
  <div class="modal" (click)="$event.stopPropagation()">
    <div class="modal-head">
      <div class="modal-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        Acquérir un produit
      </div>
      <button class="modal-close" (click)="closeModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <div class="modal-body">
      <div class="field">
        <label>Code produit <span class="req">*</span></label>
        <div class="input-wrap">
          <svg class="input-ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>
          <input [(ngModel)]="acquireCode" placeholder="Ex: PR-1001" (blur)="lookupAcquireProduct()" />
          <button class="inline-btn" (click)="lookupAcquireProduct()">Vérifier</button>
        </div>
        <div *ngIf="acquireFound" class="chip success">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          {{ acquireFound.nom }} — {{ acquireFound.code }}
        </div>
        <div *ngIf="acquireError" class="chip error">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {{ acquireError }}
        </div>
      </div>

      <div class="field">
        <label>Numéro de série <span class="opt">(optionnel)</span></label>
        <div class="input-wrap">
          <svg class="input-ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>
          <input [(ngModel)]="acquireSerial" placeholder="Ex: SN-20240312-001" />
        </div>
      </div>
    </div>

    <div class="modal-foot">
      <button class="btn-ghost" (click)="closeModal()">Annuler</button>
      <button class="btn-primary" (click)="submitAcquire()" [disabled]="acquireLoading || !acquireFound">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        {{ acquireLoading ? 'Enregistrement…' : 'Enregistrer le produit' }}
      </button>
    </div>
    <div *ngIf="acquireMsg" class="modal-msg" [class.modal-msg-ok]="acquireMsg.startsWith('✅')">{{ acquireMsg }}</div>
  </div>
</div>

<!-- ══════════════════════════════════════════════════════════════════════
     MODAL : Créer un retour
═══════════════════════════════════════════════════════════════════════ -->
<div *ngIf="activeModal === 'créer-retour'" class="overlay" (click)="closeModal()">
  <div class="modal" (click)="$event.stopPropagation()">
    <div class="modal-head">
      <div class="modal-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
        Créer un retour
      </div>
      <button class="modal-close" (click)="closeModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <div class="modal-body">
      <div class="field">
        <label>Produit <span class="req">*</span></label>
        <select [(ngModel)]="returnProductId" class="select-field">
          <option value="">— Sélectionnez un produit —</option>
          <option *ngFor="let p of userProducts" [value]="p.id">{{ p.productName }} ({{ p.productCode }})</option>
        </select>
        <div *ngIf="userProducts.length === 0" class="chip warn">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Vous n'avez aucun produit enregistré. <button class="inline-link" (click)="openModal('acquérir')">Acquérir un produit</button>
        </div>
      </div>

      <div class="field">
        <label>Description / Raison <span class="req">*</span></label>
        <div class="input-wrap">
          <textarea [(ngModel)]="returnDescription" rows="3" placeholder="Décrivez le problème rencontré…"></textarea>
        </div>
      </div>

      <div class="field">
        <label>Photo (preuve)</label>
        <div class="file-drop" (click)="returnFileInput.click()">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          <span *ngIf="!returnFile">Cliquez pour choisir une photo</span>
          <span *ngIf="returnFile" class="file-name">{{ returnFile.name }}</span>
        </div>
        <input #returnFileInput type="file" accept="image/*" style="display:none" (change)="onReturnFile($event)" />
      </div>
    </div>

    <div class="modal-foot">
      <button class="btn-ghost" (click)="closeModal()">Annuler</button>
      <button class="btn-primary" (click)="submitReturn()" [disabled]="returnLoading || !returnProductId || !returnDescription">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        {{ returnLoading ? 'Envoi…' : 'Soumettre le retour' }}
      </button>
    </div>
    <div *ngIf="returnMsg" class="modal-msg" [class.modal-msg-ok]="returnMsg.startsWith('✅')">{{ returnMsg }}</div>
  </div>
</div>
  `,
  styles: [`
    :host {
      display: block;
      font-family: 'DM Sans', 'Segoe UI', system-ui, sans-serif;
      background: #F8F7F4;
      min-height: 100vh;
    }

    /* ── Shell ──────────────────────────────────────────────────────── */
    .app-shell {
      display: flex;
      min-height: 100vh;
    }

    /* ── Sidebar ────────────────────────────────────────────────────── */
    .sidebar {
      width: 220px;
      min-width: 220px;
      background: #1C1C1E;
      display: flex;
      flex-direction: column;
      padding: 0;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 1.5rem 1.25rem 1.25rem;
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }
    .brand-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #4F9EFF;
    }
    .brand-name {
      font-size: 15px;
      font-weight: 600;
      color: #fff;
      letter-spacing: -0.2px;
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
      padding: 0.6rem 0.75rem;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 500;
      color: rgba(255,255,255,0.5);
      background: none;
      border: none;
      cursor: pointer;
      text-align: left;
      transition: all 0.15s;
      position: relative;
    }
    .nav-item:hover { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.85); }
    .nav-item.active { background: rgba(79,158,255,0.15); color: #4F9EFF; }
    .nav-badge {
      margin-left: auto;
      background: rgba(79,158,255,0.2);
      color: #4F9EFF;
      font-size: 11px;
      font-weight: 600;
      padding: 1px 7px;
      border-radius: 20px;
    }
    .sidebar-footer {
      padding: 1rem 0.75rem 1.25rem;
      border-top: 1px solid rgba(255,255,255,0.06);
    }
    .user-chip {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #4F9EFF;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      color: white;
      flex-shrink: 0;
    }
    .user-info { display: flex; flex-direction: column; gap: 1px; }
    .user-name { font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.85); }
    .user-role { font-size: 11px; color: rgba(255,255,255,0.35); }

    /* ── Main ───────────────────────────────────────────────────────── */
    .main {
      flex: 1;
      overflow-y: auto;
      padding: 2rem 2.5rem;
      min-height: 100vh;
    }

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
      color: #111;
      letter-spacing: -0.4px;
      margin: 0 0 4px;
    }
    .page-sub { font-size: 13.5px; color: #888; margin: 0; }

    /* ── KPI row ────────────────────────────────────────────────────── */
    .kpi-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 1.75rem;
    }
    .kpi-card {
      background: white;
      border-radius: 12px;
      border: 1px solid #EBEBEB;
      padding: 1.1rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .kpi-value {
      font-size: 28px;
      font-weight: 700;
      color: #111;
      line-height: 1;
    }
    .kpi-value.kpi-warn { color: #E8922A; }
    .kpi-value.kpi-ok { color: #22A06B; }
    .kpi-label { font-size: 12px; color: #999; }

    /* ── Action grid ────────────────────────────────────────────────── */
    .action-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 2.5rem;
    }
    .action-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      background: white;
      border: 1px solid #EBEBEB;
      border-radius: 14px;
      padding: 1.1rem 1.25rem;
      cursor: pointer;
      text-align: left;
      transition: all 0.15s;
    }
    .action-card:hover {
      border-color: #CACACA;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.06);
    }
    .action-card.accent { border-color: #D0E3FF; background: #F5F9FF; }
    .action-card.accent:hover { border-color: #4F9EFF; }
    .action-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: #F0F0EE;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: #555;
    }
    .action-card.accent .action-icon { background: #E1EDFF; color: #2563EB; }
    .action-text { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .action-text strong { font-size: 14px; font-weight: 600; color: #111; }
    .action-text span { font-size: 12.5px; color: #888; }
    .action-arrow { color: #CACACA; flex-shrink: 0; }

    /* ── Recent section ─────────────────────────────────────────────── */
    .recent-section { }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .section-head h2 { font-size: 16px; font-weight: 600; color: #111; margin: 0; }
    .link-btn {
      font-size: 13px;
      color: #4F9EFF;
      background: none;
      border: none;
      cursor: pointer;
      font-weight: 500;
    }
    .link-btn:hover { text-decoration: underline; }
    .retour-list { display: flex; flex-direction: column; gap: 6px; }
    .retour-row {
      display: grid;
      grid-template-columns: 160px 1fr 90px 110px;
      align-items: center;
      gap: 12px;
      background: white;
      border: 1px solid #EBEBEB;
      border-radius: 10px;
      padding: 0.75rem 1rem;
      cursor: pointer;
      transition: 0.15s;
    }
    .retour-row:hover { border-color: #CACACA; }
    .retour-product { font-size: 13.5px; font-weight: 600; color: #111; }
    .retour-desc { font-size: 13px; color: #777; }
    .retour-date { font-size: 12.5px; color: #999; text-align: right; }

    /* ── Product grid ───────────────────────────────────────────────── */
    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 14px;
    }
    .product-card {
      background: white;
      border: 1px solid #EBEBEB;
      border-radius: 14px;
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .product-card-top { display: flex; align-items: flex-start; gap: 12px; }
    .product-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: #F0F0EE;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #555;
      flex-shrink: 0;
    }
    .product-name { font-size: 14.5px; font-weight: 600; color: #111; }
    .product-code { font-size: 12px; color: #888; font-family: monospace; margin-top: 2px; }
    .product-meta { display: flex; flex-direction: column; gap: 6px; }
    .meta-row { display: flex; justify-content: space-between; align-items: center; }
    .meta-label { font-size: 12px; color: #999; }
    .meta-val { font-size: 12.5px; color: #333; font-weight: 500; }
    .mono { font-family: monospace; }
    .btn-return {
      display: flex;
      align-items: center;
      gap: 7px;
      background: #F5F9FF;
      border: 1px solid #D0E3FF;
      color: #2563EB;
      font-size: 12.5px;
      font-weight: 600;
      padding: 0.5rem 0.9rem;
      border-radius: 8px;
      cursor: pointer;
      align-self: flex-start;
      transition: 0.15s;
    }
    .btn-return:hover { background: #E1EDFF; }

    /* ── Retour table ───────────────────────────────────────────────── */
    .filter-tabs {
      display: flex;
      gap: 4px;
      margin-bottom: 1.25rem;
      background: #EFEFED;
      border-radius: 10px;
      padding: 4px;
      width: fit-content;
    }
    .tab {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 0.4rem 0.9rem;
      border-radius: 7px;
      font-size: 12.5px;
      font-weight: 500;
      color: #666;
      background: none;
      border: none;
      cursor: pointer;
      transition: 0.15s;
    }
    .tab span {
      background: rgba(0,0,0,0.08);
      border-radius: 20px;
      padding: 1px 6px;
      font-size: 11px;
    }
    .tab.active { background: white; color: #111; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    .tab.active span { background: #E8E8E6; }

    .retour-table { background: white; border: 1px solid #EBEBEB; border-radius: 12px; overflow: hidden; }
    .table-head {
      display: grid;
      grid-template-columns: 160px 1fr 80px 110px 24px;
      gap: 12px;
      padding: 0.6rem 1rem;
      background: #FAFAFA;
      border-bottom: 1px solid #F0F0EE;
      font-size: 11.5px;
      font-weight: 600;
      color: #999;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
    .table-row {
      display: grid;
      grid-template-columns: 160px 1fr 80px 110px 24px;
      gap: 12px;
      align-items: center;
      padding: 0.85rem 1rem;
      border-bottom: 1px solid #F7F7F5;
      cursor: pointer;
      transition: 0.1s;
    }
    .table-row:last-child { border-bottom: none; }
    .table-row:hover { background: #FAFAF8; }
    .td-product { font-size: 13.5px; font-weight: 600; color: #111; }
    .td-desc { font-size: 13px; color: #777; }
    .td-date { font-size: 12.5px; color: #999; }
    .row-arrow { color: #CCC; }

    /* ── Status badges ──────────────────────────────────────────────── */
    .status-badge {
      display: inline-flex;
      align-items: center;
      font-size: 11.5px;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 20px;
      letter-spacing: 0.2px;
    }
    .status-badge.lg { font-size: 13px; padding: 5px 14px; }
    .badge-pending { background: #FFF3DC; color: #92600A; }
    .badge-in-progress { background: #E8F0FE; color: #1A56DB; }
    .badge-ok { background: #DCFCE7; color: #166534; }
    .badge-rejected { background: #FEE2E2; color: #991B1B; }

    /* ── Detail ─────────────────────────────────────────────────────── */
    .back-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13.5px;
      font-weight: 500;
      color: #555;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0;
    }
    .back-btn:hover { color: #111; }
    .detail-layout {
      display: grid;
      grid-template-columns: 1fr 280px;
      gap: 16px;
    }
    .detail-card {
      background: white;
      border: 1px solid #EBEBEB;
      border-radius: 14px;
      padding: 1.5rem;
    }
    .detail-card h2 { font-size: 18px; font-weight: 700; color: #111; margin: 0 0 8px; }
    .detail-card h3 { font-size: 13px; font-weight: 600; color: #999; text-transform: uppercase; letter-spacing: 0.4px; margin: 0 0 8px; }
    .detail-card-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      gap: 1rem;
    }
    .detail-date { font-size: 13px; color: #999; white-space: nowrap; }
    .detail-section { margin-bottom: 1.5rem; }
    .detail-section p { font-size: 14px; color: #444; line-height: 1.6; margin: 0; }
    .decision-box {
      background: #F9F9F7;
      border-left: 3px solid #4F9EFF;
      border-radius: 0 8px 8px 0;
      padding: 0.75rem 1rem;
      font-size: 13.5px;
      color: #333;
    }
    .proof-img { max-width: 100%; border-radius: 10px; border: 1px solid #EBEBEB; }
    .timeline { display: flex; flex-direction: column; gap: 0; }
    .timeline-item { display: flex; gap: 12px; position: relative; padding-bottom: 1.25rem; }
    .timeline-item:last-child { padding-bottom: 0; }
    .timeline-item:not(:last-child)::before {
      content: '';
      position: absolute;
      left: 5px;
      top: 16px;
      bottom: 0;
      width: 1px;
      background: #EBEBEB;
    }
    .timeline-dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: #4F9EFF;
      border: 2px solid white;
      outline: 1px solid #D0E3FF;
      flex-shrink: 0;
      margin-top: 4px;
    }
    .timeline-action { font-size: 13.5px; font-weight: 500; color: #222; }
    .timeline-date { font-size: 12px; color: #AAA; margin-top: 2px; }
    .empty-timeline { font-size: 13px; color: #AAA; }

    /* ── Empty states ───────────────────────────────────────────────── */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 3rem;
      color: #CCC;
      text-align: center;
    }
    .empty-state p { font-size: 14px; color: #999; margin: 0; }

    /* ── Buttons ────────────────────────────────────────────────────── */
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: #111;
      color: white;
      border: none;
      padding: 0.6rem 1.2rem;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      transition: 0.15s;
      white-space: nowrap;
    }
    .btn-primary:hover:not(:disabled) { background: #2A2A2A; }
    .btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: none;
      color: #555;
      border: 1px solid #DDD;
      padding: 0.6rem 1.1rem;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      transition: 0.15s;
    }
    .btn-ghost:hover { background: #F5F5F3; border-color: #C5C5C5; }

    /* ── Overlay / Modal ────────────────────────────────────────────── */
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      backdrop-filter: blur(2px);
    }
    .modal {
      background: white;
      border-radius: 16px;
      max-width: 480px;
      width: 92%;
      max-height: 88vh;
      overflow-y: auto;
      box-shadow: 0 20px 50px rgba(0,0,0,0.18);
    }
    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.1rem 1.25rem;
      border-bottom: 1px solid #F0F0EE;
    }
    .modal-title {
      display: flex;
      align-items: center;
      gap: 9px;
      font-size: 15px;
      font-weight: 700;
      color: #111;
    }
    .modal-close {
      background: #F5F5F3;
      border: none;
      width: 30px;
      height: 30px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #777;
      transition: 0.15s;
    }
    .modal-close:hover { background: #EEEEED; color: #111; }
    .modal-body { padding: 1.25rem; display: flex; flex-direction: column; gap: 1.1rem; }
    .modal-foot {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 1rem 1.25rem 1.25rem;
      border-top: 1px solid #F0F0EE;
    }
    .modal-msg {
      margin: 0 1.25rem 1.25rem;
      background: #FFF3DC;
      color: #92600A;
      border-radius: 8px;
      padding: 0.6rem 0.9rem;
      font-size: 13px;
    }
    .modal-msg.modal-msg-ok { background: #DCFCE7; color: #166534; }

    /* ── Form fields ────────────────────────────────────────────────── */
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field label { font-size: 13px; font-weight: 600; color: #333; }
    .req { color: #E02020; }
    .opt { font-weight: 400; color: #AAA; }
    .input-wrap {
      display: flex;
      align-items: center;
      gap: 6px;
      position: relative;
    }
    .input-wrap input, .input-wrap textarea {
      flex: 1;
      padding: 0.6rem 0.75rem 0.6rem 2rem;
      border: 1.5px solid #E5E5E3;
      border-radius: 8px;
      font-size: 13.5px;
      font-family: inherit;
      color: #111;
      background: #FAFAFA;
      outline: none;
      transition: 0.15s;
    }
    .input-wrap textarea { padding-left: 0.75rem; resize: vertical; }
    .input-wrap input:focus, .input-wrap textarea:focus {
      border-color: #4F9EFF;
      background: white;
      box-shadow: 0 0 0 3px rgba(79,158,255,0.1);
    }
    .input-ic {
      position: absolute;
      left: 9px;
      color: #AAA;
      pointer-events: none;
    }
    .inline-btn {
      background: #F0F0EE;
      border: 1px solid #E0E0DE;
      padding: 0.55rem 0.9rem;
      border-radius: 8px;
      font-size: 12.5px;
      font-weight: 600;
      color: #444;
      cursor: pointer;
      white-space: nowrap;
      transition: 0.15s;
    }
    .inline-btn:hover { background: #E8E8E6; }
    .select-field {
      padding: 0.6rem 0.75rem;
      border: 1.5px solid #E5E5E3;
      border-radius: 8px;
      font-size: 13.5px;
      font-family: inherit;
      color: #111;
      background: #FAFAFA;
      outline: none;
      width: 100%;
      cursor: pointer;
      transition: 0.15s;
    }
    .select-field:focus { border-color: #4F9EFF; background: white; box-shadow: 0 0 0 3px rgba(79,158,255,0.1); }
    .file-drop {
      display: flex;
      align-items: center;
      gap: 10px;
      border: 1.5px dashed #DDD;
      border-radius: 10px;
      padding: 0.9rem 1rem;
      color: #AAA;
      font-size: 13px;
      cursor: pointer;
      transition: 0.15s;
    }
    .file-drop:hover { border-color: #4F9EFF; color: #4F9EFF; background: #F5F9FF; }
    .file-name { color: #22A06B; font-weight: 500; }

    /* ── Chips ──────────────────────────────────────────────────────── */
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      font-weight: 500;
      padding: 4px 10px;
      border-radius: 20px;
    }
    .chip.success { background: #DCFCE7; color: #166534; }
    .chip.error { background: #FEE2E2; color: #991B1B; }
    .chip.warn { background: #FFF3DC; color: #92600A; }
    .inline-link {
      background: none;
      border: none;
      color: #4F9EFF;
      font-size: inherit;
      font-weight: 600;
      cursor: pointer;
      padding: 0;
      text-decoration: underline;
    }

    /* ── Responsive ─────────────────────────────────────────────────── */
    @media (max-width: 768px) {
      .sidebar { display: none; }
      .main { padding: 1.25rem; }
      .kpi-row { grid-template-columns: repeat(2, 1fr); }
      .action-grid { grid-template-columns: 1fr; }
      .detail-layout { grid-template-columns: 1fr; }
      .table-head { display: none; }
      .table-row { grid-template-columns: 1fr 1fr; row-gap: 4px; }
      .retour-row { grid-template-columns: 1fr 90px; }
      .retour-desc { display: none; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  view: ActiveView = 'home';
  activeModal: ActiveModal = null;

  // ── User's products ──────────────────────────────────────────────────
  userProducts: UserProduct[] = [];

  // ── Returns ──────────────────────────────────────────────────────────
  retours: RetourProduit[] = [];
  retourFilter: string = 'TOUS';
  selectedRetour: RetourProduit | null = null;

  // ── Acquire modal state ───────────────────────────────────────────────
  acquireCode = '';
  acquireSerial = '';
  acquireFound: ProductDTO | null = null;
  acquireError = '';
  acquireLoading = false;
  acquireMsg = '';

  // ── Return modal state ────────────────────────────────────────────────
  returnProductId: number | string = '';
  returnDescription = '';
  returnFile: File | null = null;
  returnLoading = false;
  returnMsg = '';

  constructor(
    private authService: AuthService,
    private productService: ProductApiService,
    private userService: UserService,
    private uploadService: UploadService,
    private returnsService: ReturnsService,
    private saleOrderService: SaleOrderService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadUserProducts();
    this.loadRetours();
  }

  // ── Computed ─────────────────────────────────────────────────────────
  get initials(): string {
    return (this.currentUser?.nom || '?')
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
  get pendingCount(): number {
    return this.retours.filter(r => r.etat === 'EN_ATTENTE').length;
  }
  get validatedCount(): number {
    return this.retours.filter(r => r.etat === 'VALIDE').length;
  }
  get filteredRetours(): RetourProduit[] {
    if (this.retourFilter === 'TOUS') return this.retours;
    return this.retours.filter(r => r.etat === this.retourFilter as any);
  }

  countByEtat(etat: string): number {
    return this.retours.filter(r => r.etat === etat).length;
  }

  etatClass(etat: string): string {
    const map: Record<string, string> = {
      EN_ATTENTE: 'badge-pending',
      EN_COURS: 'badge-in-progress',
      VALIDE: 'badge-ok',
      REJETE: 'badge-rejected'
    };
    return map[etat] ?? 'badge-pending';
  }

  etatLabel(etat: string): string {
    const map: Record<string, string> = {
      EN_ATTENTE: 'En attente',
      EN_COURS: 'En cours',
      VALIDE: 'Validé',
      REJETE: 'Rejeté'
    };
    return map[etat] ?? etat;
  }

  // ── Data loading ──────────────────────────────────────────────────────
  loadUserProducts(): void {
    // Replace with real service call, e.g.:
    // this.userProductService.getMine().subscribe(data => this.userProducts = data);
    this.userProducts = [
      { id: 1, productId: 101, productName: 'Moniteur Dell 27"', productCode: 'PR-1001', serial: 'SN-20240312-001', dateAcquired: '2024-03-12' },
      { id: 2, productId: 102, productName: 'Clavier Logitech MX', productCode: 'PR-1002', dateAcquired: '2024-05-01' }
    ];
  }

  loadRetours(): void {
    // Replace with real service call
    this.retours = [
      {
        id: 1, userProductId: 1, productName: 'Moniteur Dell 27"',
        description: 'Pixel mort en haut à droite de l\'écran, visible sur fond blanc.',
        date: '2024-06-15', etat: 'EN_COURS', decision: undefined,
        history: [
          { date: '2024-06-15T10:22:00', action: 'Demande soumise' },
          { date: '2024-06-16T09:05:00', action: 'Pris en charge par le service qualité' }
        ]
      },
      {
        id: 2, userProductId: 2, productName: 'Clavier Logitech MX',
        description: 'Touche Entrée ne répond plus après 3 mois.',
        date: '2024-05-28', etat: 'VALIDE', decision: 'Remplacement approuvé. Un nouveau produit vous sera envoyé sous 5 jours ouvrés.',
        history: [
          { date: '2024-05-28T14:00:00', action: 'Demande soumise' },
          { date: '2024-05-30T11:20:00', action: 'Inspectée par le contrôle qualité' },
          { date: '2024-06-01T08:45:00', action: 'Décision : remplacement validé' }
        ]
      }
    ];
  }

  // ── Modal control ─────────────────────────────────────────────────────
  openModal(type: ActiveModal): void {
    this.activeModal = type;
    if (type === 'acquérir') this.resetAcquireForm();
    if (type === 'créer-retour') this.resetReturnForm();
  }

  closeModal(): void {
    this.activeModal = null;
  }

  // ── Detail navigation ─────────────────────────────────────────────────
  openDetail(r: RetourProduit): void {
    this.selectedRetour = r;
    this.view = 'detail-retour';
  }

  openReturnFromProduct(p: UserProduct): void {
    this.openModal('créer-retour');
    this.returnProductId = p.id;
  }

  // ── Acquire product ───────────────────────────────────────────────────
  resetAcquireForm(): void {
    this.acquireCode = '';
    this.acquireSerial = '';
    this.acquireFound = null;
    this.acquireError = '';
    this.acquireLoading = false;
    this.acquireMsg = '';
  }

  lookupAcquireProduct(): void {
    if (!this.acquireCode.trim()) { this.acquireError = 'Entrez un code produit.'; return; }
    this.productService.getByCode(this.acquireCode).subscribe({
      next: (p) => { this.acquireFound = p; this.acquireError = ''; },
      error: () => { this.acquireFound = null; this.acquireError = 'Produit introuvable.'; }
    });
  }

  submitAcquire(): void {
    if (!this.acquireFound || !this.currentUser || !this.acquireFound.id) return;
    this.acquireLoading = true;
    // Replace with real call:
    // this.userProductService.create({ userId: this.currentUser.id, productId: this.acquireFound.id, serial: this.acquireSerial }).subscribe(...)
    setTimeout(() => {
      this.userProducts.push({
        id: Date.now(),
        productId: this.acquireFound!.id!,
        productName: this.acquireFound!.nom,
        productCode: this.acquireFound!.code,
        serial: this.acquireSerial || undefined,
        dateAcquired: new Date().toISOString().slice(0, 10)
      });
      this.acquireMsg = '✅ Produit enregistré avec succès.';
      this.acquireLoading = false;
      setTimeout(() => this.closeModal(), 1400);
    }, 800);
  }

  // ── Create return ─────────────────────────────────────────────────────
  resetReturnForm(): void {
    this.returnProductId = '';
    this.returnDescription = '';
    this.returnFile = null;
    this.returnLoading = false;
    this.returnMsg = '';
  }

  onReturnFile(event: any): void {
    const f = event.target.files?.[0];
    if (f) this.returnFile = f;
  }

  submitReturn(): void {
    if (!this.returnProductId || !this.returnDescription.trim()) {
      this.returnMsg = 'Veuillez remplir tous les champs obligatoires.';
      return;
    }

    const doCreate = (imageUrl?: string) => {
      const product = this.userProducts.find(p => p.id === Number(this.returnProductId));
      const payload: any = {
        userProductId: Number(this.returnProductId),
        description: this.returnDescription,
        date: new Date().toISOString(),
        etat: 'EN_ATTENTE'
      };
      if (imageUrl) payload.photoUrl = imageUrl;

      // Replace with real call: this.returnsService.create(payload).subscribe(...)
      setTimeout(() => {
        const newRetour: RetourProduit = {
          id: Date.now(),
          userProductId: Number(this.returnProductId),
          productName: product?.productName ?? '—',
          description: this.returnDescription,
          date: new Date().toISOString().slice(0, 10),
          etat: 'EN_ATTENTE',
          photoUrl: imageUrl,
          history: [{ date: new Date().toISOString(), action: 'Demande soumise' }]
        };
        this.retours.unshift(newRetour);
        this.returnMsg = '✅ Retour soumis avec succès.';
        this.returnLoading = false;
        setTimeout(() => { this.closeModal(); this.view = 'mes-retours'; }, 1400);
      }, 800);
    };

    this.returnLoading = true;
    if (this.returnFile) {
      this.uploadService.upload(this.returnFile).subscribe({
        next: res => doCreate(res.url || '/api/uploads/files/' + res.filename),
        error: () => { this.returnMsg = 'Erreur lors de l\'upload de la photo.'; this.returnLoading = false; }
      });
    } else {
      doCreate();
    }
  }
}