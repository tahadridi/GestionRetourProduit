import { Component, ElementRef, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { User } from '../../models';
import { ProductApiService, ProductDTO } from '../../services/product-api.service';
import { UploadService } from '../../services/upload.service';
import { ReturnsService } from '../../services/returns.service';
import { SaleOrderService } from '../../services/sale-order.service';
import { PurchaseService, Purchase } from '../../services/purchase.service';
import { ReviewService, ProductReview } from '../../services/review.service';
import { ReclamationService } from '../../services/reclamation.service';

// ── Types ─────────────────────────────────────────────────────────────────────
interface UserProduct {
  id: number;
  productId: number;
  productName: string;
  productCode: string;
  serial?: string;
  dateAcquired: string;
  imageUrl?: string;
  prix?: number;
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

type ActiveView = 'home' | 'mes-produits' | 'mes-retours' | 'detail-retour' | 'catalog';
type ActiveModal = null | 'créer-retour' | 'créer-reclamation';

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
        <span class="nav-badge">{{ activeUserProducts.length }}</span>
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
      <button class="logout-btn" (click)="logout()">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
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
          <p class="page-sub">Bon retour{{ currentUser ? ', ' + currentUser.nom : '' }}</p>
        </div>
      </header>

      <div class="kpi-row">
        <div class="kpi-card">
          <span class="kpi-value">{{ activeUserProducts.length }}</span>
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
        <button class="action-card accent" (click)="showCatalog()">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          </div>
          <div class="action-text">
            <strong>Acquérir un produit</strong>
            <span>Parcourez le catalogue et achetez des produits</span>
          </div>
          <svg class="action-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>

        <button class="action-card" (click)="view = 'mes-produits'">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
          </div>
          <div class="action-text">
            <strong>Voir mes produits</strong>
            <span>{{ activeUserProducts.length }} produit(s) enregistré(s)</span>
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

        <button class="action-card" (click)="openModal('créer-reclamation')">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div class="action-text">
            <strong>Soumettre une réclamation</strong>
            <span>Signalez un problème au service qualité</span>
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
          <p class="page-sub">{{ activeUserProducts.length }} produit(s) actif(s) sous votre compte</p>
        </div>
        <button class="btn-primary" (click)="showCatalog()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Acquérir un produit
        </button>
      </header>

      <!-- Search + Sort bar -->
      <div class="table-toolbar" *ngIf="userProducts.length > 0">
        <div class="search-input-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Rechercher par nom ou code…" [(ngModel)]="productSearch" />
        </div>
        <button class="sort-btn" (click)="productSortDir = productSortDir === 'desc' ? 'asc' : 'desc'">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="9" y2="18"/></svg>
          Date {{ productSortDir === 'desc' ? '↓ Plus récent' : '↑ Plus ancien' }}
        </button>
      </div>

      <div *ngIf="activeUserProducts.length === 0 && userProducts.length === 0" class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        <p>Aucun produit enregistré</p>
        <button class="btn-primary" (click)="showCatalog()">Acquérir mon premier produit</button>
      </div>

      <div *ngIf="activeUserProducts.length === 0 && userProducts.length > 0" class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><polyline points="20 6 9 17 4 12"/></svg>
        <p>Tous vos produits ont été retournés et approuvés</p>
        <button class="btn-primary" (click)="showCatalog()">Acquérir un nouveau produit</button>
      </div>

      <div class="product-grid" *ngIf="activeUserProducts.length > 0">
        <div class="product-card" *ngFor="let p of activeUserProducts">
          <!-- Product image -->
          <div class="product-card-image"
               [style.background-image]="p.imageUrl ? 'url(' + p.imageUrl + ')' : 'none'"
               [class.no-image]="!p.imageUrl">
            <div *ngIf="!p.imageUrl" class="product-card-placeholder">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
            </div>
          </div>
          <!-- Card body -->
          <div class="product-card-body">
            <div class="product-card-header">
              <div>
                <div class="product-name">{{ p.productName }}</div>
                <div class="product-code">{{ p.productCode }}</div>
              </div>
              <div class="product-price" *ngIf="p.prix">{{ p.prix | number:'1.2-2' }} TND</div>
            </div>
            <div class="product-meta">
              <div class="meta-row" *ngIf="p.serial">
                <span class="meta-label">N° série</span>
                <span class="meta-val mono">{{ p.serial }}</span>
              </div>
              <div class="meta-row">
                <span class="meta-label">Acheté le</span>
                <span class="meta-val">{{ p.dateAcquired | date:'dd MMM yyyy' }}</span>
              </div>
            </div>
            <button class="btn-return" (click)="openReturnFromProduct(p)">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
              Créer un retour
            </button>
            <button class="btn-review" (click)="openReviewModal(p)">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              Laisser un avis
            </button>
          </div>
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

      <!-- Search + Sort bar -->
      <div class="table-toolbar">
        <div class="search-input-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Rechercher par produit ou raison…" [(ngModel)]="retourSearch" />
        </div>
        <button class="sort-btn" (click)="retourSortDir = retourSortDir === 'desc' ? 'asc' : 'desc'">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="9" y2="18"/></svg>
          Date {{ retourSortDir === 'desc' ? '↓ Plus récent' : '↑ Plus ancien' }}
        </button>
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

    <!-- ═══ CATALOG VIEW ═════════════════════════════════════════════ -->
    <div *ngIf="view === 'catalog'" class="page-catalog">
      <header class="page-header">
        <button class="back-btn" (click)="view = 'home'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          Retour au tableau de bord
        </button>
      </header>

      <div class="catalog-header">
        <h2>Catalogue de produits</h2>
        <p>Parcourez et achetez nos produits</p>
      </div>

      <!-- Loading Spinner -->
      <div *ngIf="loadingCatalog" class="loading-container">
        <div class="spinner"></div>
        <p>Chargement des produits...</p>
      </div>

      <!-- Products Grid -->
      <div *ngIf="!loadingCatalog" class="catalog-products-grid">
        <div *ngFor="let product of catalogProducts" class="catalog-product-card">
          <!-- Badge -->
          <div class="catalog-badge-container">
            <span *ngIf="(product.stockActuel || 0) <= 5 && (product.stockActuel || 0) > 0" class="catalog-badge sale">-20%</span>
            <span *ngIf="(product.stockActuel || 0) === 0" class="catalog-badge out">Épuisé</span>
          </div>

          <!-- Product Image -->
          <div class="catalog-product-image" [style.background]="product.imageUrl ? 'url(' + product.imageUrl + ') center/cover' : '#E5E7EB'">
            <!-- No character shown -->
          </div>
          
          <!-- Product Info -->
          <div class="catalog-product-info">
            <!-- Price -->
            <div class="catalog-price-row">
              <span class="catalog-price">{{ (product.prix || 0) | number:'1.2-2' }} TND</span>
              <span class="catalog-old-price" *ngIf="(product.stockActuel || 0) <= 5 && (product.stockActuel || 0) > 0">
                {{ ((product.prix || 0) * 1.2) | number:'1.2-2' }} TND
              </span>
            </div>

            <!-- Product Name -->
            <h3 class="catalog-product-name">{{ product.nom }}</h3>

            <!-- Rating -->
            <div class="catalog-rating">
              <span class="catalog-stars">{{ getStars(product.id || 0) }}</span>
              <span class="catalog-avg" *ngIf="getReviewCount(product.id || 0) > 0">{{ getAvgRating(product.id || 0) }}</span>
              <span class="catalog-review-count">({{ getReviewCount(product.id || 0) }} avis)</span>
            </div>

            <!-- Description -->
            <p class="catalog-product-description">{{ product.description || 'Aucune description' }}</p>

            <!-- Stock Badge -->
            <div class="catalog-stock" [class.low]="(product.stockActuel || 0) < 10">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
              {{ product.stockActuel || 0 }} unités
            </div>

            <!-- Buy Button -->
            <button class="catalog-btn-buy" (click)="openBuyModal(product)" [disabled]="(product.stockActuel || 0) === 0">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              {{ (product.stockActuel || 0) > 0 ? 'Acheter maintenant' : 'Indisponible' }}
            </button>
          </div>
        </div>
      </div>

      <div *ngIf="!loadingCatalog && catalogProducts.length === 0" class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
        <p>Aucun produit disponible</p>
      </div>
    </div>

  </main>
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
          Vous n'avez aucun produit enregistré. <button class="inline-link" (click)="showCatalog()">Voir le catalogue</button>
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

<!-- ══════════════════════════════════════════════════════════════════════
     MODAL : Créer une réclamation
═══════════════════════════════════════════════════════════════════════ -->
<div *ngIf="activeModal === 'créer-reclamation'" class="overlay" (click)="closeModal()">
  <div class="modal" (click)="$event.stopPropagation()">
    <div class="modal-head">
      <div class="modal-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        Soumettre une réclamation
      </div>
      <button class="modal-close" (click)="closeModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <div class="field">
        <label>Sujet <span class="req">*</span></label>
        <input class="input-field" [(ngModel)]="reclamationSujet" placeholder="Ex: Produit défectueux, retard de livraison…" />
      </div>
      <div class="field">
        <label>Description <span class="req">*</span></label>
        <textarea class="input-field" [(ngModel)]="reclamationDescription" rows="4" placeholder="Décrivez votre problème en détail…"></textarea>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn-ghost" (click)="closeModal()">Annuler</button>
      <button class="btn-primary" (click)="submitReclamation()" [disabled]="reclamationLoading">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        {{ reclamationLoading ? 'Envoi…' : 'Soumettre' }}
      </button>
    </div>
    <div *ngIf="reclamationMsg" class="modal-msg" [class.modal-msg-ok]="reclamationMsg.startsWith('✅')">{{ reclamationMsg }}</div>
  </div>
</div>

<!-- ══════════════════════════════════════════════════════════════════════
     MODAL : Confirmer l'achat
═══════════════════════════════════════════════════════════════════════ -->
<div *ngIf="buyModalVisible" class="overlay" (click)="!buyLoading && closeBuyModal()">
  <div class="modal buy-modal" (click)="$event.stopPropagation()">

    <!-- Success state -->
    <div *ngIf="buySuccess" class="buy-success">
      <div class="buy-success-icon">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <h3>Achat réussi !</h3>
      <p><strong>{{ buyModalProduct?.nom }}</strong> a été ajouté à vos produits.</p>
      <button class="btn-primary" (click)="closeBuyModal()">Voir mes produits</button>
    </div>

    <!-- Confirm state -->
    <div *ngIf="!buySuccess">
      <div class="modal-head">
        <div class="modal-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          Confirmer l'achat
        </div>
        <button class="modal-close" (click)="closeBuyModal()" [disabled]="buyLoading">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="modal-body" *ngIf="buyModalProduct">
        <!-- Product preview -->
        <div class="buy-product-preview">
          <div class="buy-product-img"
               [style.background-image]="buyModalProduct.imageUrl ? 'url(' + buyModalProduct.imageUrl + ')' : 'none'"
               [class.no-img]="!buyModalProduct.imageUrl">
            <svg *ngIf="!buyModalProduct.imageUrl" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
          </div>
          <div class="buy-product-info">
            <div class="buy-product-name">{{ buyModalProduct.nom }}</div>
            <div class="buy-product-code">{{ buyModalProduct.code }}</div>
            <div class="buy-product-stock">{{ buyModalProduct.stockActuel }} unité(s) disponible(s)</div>
          </div>
        </div>

        <div class="buy-price-row">
          <span class="buy-price-label">Prix total</span>
          <span class="buy-price-value">{{ (buyModalProduct.prix || 0) | number:'1.2-2' }} TND</span>
        </div>
      </div>

      <div class="modal-foot">
        <button class="btn-ghost" (click)="closeBuyModal()" [disabled]="buyLoading">Annuler</button>
        <button class="btn-primary" (click)="confirmBuy()" [disabled]="buyLoading">
          <svg *ngIf="!buyLoading" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          {{ buyLoading ? 'Traitement…' : "Confirmer l'achat" }}
        </button>
      </div>
      <div *ngIf="buyMsg" class="modal-msg" [class.modal-msg-ok]="buyMsg.startsWith('✅')">{{ buyMsg }}</div>
    </div>
  </div>
</div>
<!-- ══════════════════════════════════════════════════════════════════════
     MODAL : Laisser un avis
═══════════════════════════════════════════════════════════════════════ -->
<div *ngIf="reviewModalVisible" class="overlay" (click)="closeReviewModal()">
  <div class="modal" (click)="$event.stopPropagation()">
    <div class="modal-head">
      <div class="modal-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        Laisser un avis — {{ reviewProduct?.productName }}
      </div>
      <button class="modal-close" (click)="closeReviewModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <!-- Star rating picker -->
      <div class="field">
        <label>Note <span class="req">*</span></label>
        <div class="star-picker">
          <button *ngFor="let s of [1,2,3,4,5]" class="star-btn" [class.active]="reviewRating >= s"
                  (click)="reviewRating = s">★</button>
          <span class="star-label" *ngIf="reviewRating > 0">{{ reviewRating }}/5</span>
          <span class="star-label muted" *ngIf="reviewRating === 0">Cliquez pour noter</span>
        </div>
      </div>
      <div class="field">
        <label>Commentaire</label>
        <textarea class="input-field" [(ngModel)]="reviewComment" rows="3"
                  placeholder="Partagez votre expérience avec ce produit…"></textarea>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn-ghost" (click)="closeReviewModal()">Annuler</button>
      <button class="btn-primary" (click)="submitReview()" [disabled]="reviewLoading || reviewRating === 0">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        {{ reviewLoading ? 'Envoi…' : 'Publier l\'avis' }}
      </button>
    </div>
    <div *ngIf="reviewMsg" class="modal-msg" [class.modal-msg-ok]="reviewMsg.startsWith('✅')">{{ reviewMsg }}</div>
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
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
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
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 16px;
    }
    .product-card {
      background: white;
      border: 1px solid #EBEBEB;
      border-radius: 16px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .product-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.09); }

    /* Image area */
    .product-card-image {
      width: 100%;
      height: 180px;
      background-size: cover;
      background-position: center;
      background-color: #F0F0EE;
      position: relative;
    }
    .product-card-image.no-image { background-color: #F0F0EE; }
    .product-card-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #BDBDBD;
    }

    /* Card body */
    .product-card-body {
      padding: 1rem 1.1rem 1.1rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      flex: 1;
    }
    .product-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
    .product-price { font-size: 14px; font-weight: 700; color: #111; white-space: nowrap; }
    .product-name { font-size: 14.5px; font-weight: 600; color: #111; line-height: 1.3; }
    .product-code { font-size: 11.5px; color: #888; font-family: monospace; margin-top: 2px; }
    .product-meta { display: flex; flex-direction: column; gap: 5px; }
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

    .btn-review {
      display: flex;
      align-items: center;
      gap: 7px;
      background: #FFFBEB;
      border: 1px solid #FDE68A;
      color: #D97706;
      font-size: 12.5px;
      font-weight: 600;
      padding: 0.5rem 0.9rem;
      border-radius: 8px;
      cursor: pointer;
      align-self: flex-start;
      transition: 0.15s;
    }
    .btn-review:hover { background: #FEF3C7; }

    /* ── Star picker ────────────────────────────────────────────────── */
    .star-picker { display: flex; align-items: center; gap: 4px; }
    .star-btn {
      background: none;
      border: none;
      font-size: 28px;
      color: #D1D5DB;
      cursor: pointer;
      padding: 0;
      line-height: 1;
      transition: color 0.1s, transform 0.1s;
    }
    .star-btn.active { color: #FBBF24; }
    .star-btn:hover { transform: scale(1.2); color: #FBBF24; }
    .star-label { font-size: 13px; font-weight: 600; color: #374151; margin-left: 6px; }
    .star-label.muted { color: #9CA3AF; font-weight: 400; }

    /* ── Retour table ───────────────────────────────────────────────── */
    .filter-tabs {
      display: flex;
      gap: 4px;
      margin-bottom: 1rem;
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

    /* Search + Sort toolbar */
    .table-toolbar {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }
    .search-input-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      background: white;
      border: 1.5px solid #E5E7EB;
      border-radius: 10px;
      padding: 0.55rem 1rem;
      flex: 1;
      min-width: 220px;
      max-width: 380px;
    }
    .search-input-wrap svg { color: #9CA3AF; flex-shrink: 0; }
    .search-input-wrap input { border: none; outline: none; font-size: 13.5px; font-family: inherit; color: #111; width: 100%; background: transparent; }
    .sort-btn {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 0.55rem 1rem;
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
    .sort-btn:hover { border-color: #4F9EFF; color: #4F9EFF; }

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

    /* ── Buy modal ──────────────────────────────────────────────────── */
    .buy-modal { max-width: 420px; }
    .buy-product-preview {
      display: flex;
      gap: 14px;
      align-items: center;
      padding: 1rem;
      background: #F8F7F4;
      border-radius: 12px;
      margin-bottom: 1rem;
    }
    .buy-product-img {
      width: 72px;
      height: 72px;
      border-radius: 10px;
      background-size: cover;
      background-position: center;
      background-color: #EBEBEB;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #BDBDBD;
    }
    .buy-product-img.no-img { background-color: #EBEBEB; }
    .buy-product-info { display: flex; flex-direction: column; gap: 3px; }
    .buy-product-name { font-size: 15px; font-weight: 600; color: #111; }
    .buy-product-code { font-size: 12px; color: #888; font-family: monospace; }
    .buy-product-stock { font-size: 12px; color: #16A34A; font-weight: 500; margin-top: 2px; }
    .buy-price-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      background: #F0FDF4;
      border-radius: 10px;
      border: 1px solid #BBF7D0;
    }
    .buy-price-label { font-size: 13.5px; color: #374151; font-weight: 500; }
    .buy-price-value { font-size: 20px; font-weight: 700; color: #111; }

    /* Success state */
    .buy-success {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 2rem 1.5rem;
      text-align: center;
    }
    .buy-success-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: #D1FAE5;
      color: #059669;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .buy-success h3 { font-size: 18px; font-weight: 700; color: #111; }
    .buy-success p { font-size: 14px; color: #6B7280; }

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
      font-size: 0.875rem;
      background: #FAFAF9;
      color: #1A1A1A;
      font-family: inherit;
      outline: none;
      transition: 0.15s;
      width: 100%;
    }
    .select-field:focus { border-color: #4F9EFF; background: white; box-shadow: 0 0 0 3px rgba(79,158,255,0.1); }
    .input-field {
      width: 100%;
      padding: 0.6rem 0.75rem;
      border: 1.5px solid #E5E5E3;
      border-radius: 8px;
      font-size: 0.875rem;
      background: #FAFAF9;
      color: #1A1A1A;
      font-family: inherit;
      outline: none;
      transition: 0.15s;
      resize: vertical;
      box-sizing: border-box;
    }
    .input-field:focus { border-color: #4F9EFF; background: white; box-shadow: 0 0 0 3px rgba(79,158,255,0.1); }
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
    
    /* ── Catalog Styles ─────────────────────────────────────────────── */
    .page-catalog {
      max-width: 1400px;
      margin: 0 auto;
    }
    
    .catalog-header {
      margin-bottom: 2rem;
    }
    
    .catalog-header h2 {
      font-size: 24px;
      font-weight: 700;
      color: #111;
      margin: 0 0 8px;
    }
    
    .catalog-header p {
      font-size: 14px;
      color: #777;
      margin: 0;
    }
    
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem;
    }
    
    .catalog-products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 2rem;
    }
    
    .catalog-product-card {
      background: white;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid #EBEBEB;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      position: relative;
    }
    
    .catalog-product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }
    
    .catalog-badge-container {
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 10;
    }
    
    .catalog-badge {
      display: inline-block;
      padding: 0.35rem 0.75rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .catalog-badge.sale {
      background: #ef4444;
      color: white;
    }
    
    .catalog-badge.out {
      background: #6b7280;
      color: white;
    }
    
    .catalog-product-image {
      width: 100%;
      height: 280px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .catalog-product-info {
      padding: 1.5rem;
    }
    
    .catalog-price-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
    }
    
    .catalog-price {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1a1a1a;
    }
    
    .catalog-old-price {
      font-size: 1.1rem;
      color: #9ca3af;
      text-decoration: line-through;
    }
    
    .catalog-product-name {
      font-size: 1.1rem;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0 0 0.5rem 0;
      line-height: 1.4;
    }
    
    .catalog-rating {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      margin-bottom: 0.75rem;
    }

    .catalog-stars {
      color: #fbbf24;
      font-size: 0.95rem;
      letter-spacing: 1px;
    }

    .catalog-avg {
      font-size: 0.85rem;
      font-weight: 700;
      color: #111;
    }

    .catalog-review-count {
      font-size: 0.8rem;
      color: #9ca3af;
    }
    
    .catalog-product-description {
      color: #6b7280;
      font-size: 0.9rem;
      line-height: 1.5;
      margin-bottom: 1rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    
    .catalog-stock {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: #F0FDF4;
      color: #16A34A;
      font-size: 12px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 6px;
      margin-bottom: 1rem;
    }
    
    .catalog-stock.low {
      background: #FEF2F2;
      color: #DC2626;
    }
    
    .catalog-btn-buy {
      width: 100%;
      padding: 0.85rem;
      background: #111;
      color: white;
      border: 2px solid #111;
      border-radius: 50px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    
    .catalog-btn-buy:hover:not(:disabled) {
      background: white;
      color: #111;
    }
    
    .catalog-btn-buy:disabled {
      background: #e5e7eb;
      border-color: #e5e7eb;
      color: #9ca3af;
      cursor: not-allowed;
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
  purchases: Purchase[] = [];

  // ── Returns ──────────────────────────────────────────────────────────
  retours: RetourProduit[] = [];
  retourFilter: string = 'TOUS';
  retourSearch: string = '';
  retourSortDir: 'desc' | 'asc' = 'desc';
  selectedRetour: RetourProduit | null = null;

  // ── Products filter/sort ──────────────────────────────────────────────
  productSearch: string = '';
  productSortDir: 'desc' | 'asc' = 'desc';

  // ── Catalog ──────────────────────────────────────────────────────────
  catalogProducts: ProductDTO[] = [];
  loadingCatalog = false;
  productReviews: Map<number, ProductReview[]> = new Map();

  // ── Return modal state ────────────────────────────────────────────────
  returnProductId: number | string = '';
  returnDescription = '';
  returnFile: File | null = null;
  returnLoading = false;
  returnMsg = '';

  // ── Buy confirmation modal ────────────────────────────────────────────
  buyModalVisible = false;
  buyModalProduct: any = null;
  buyLoading = false;
  buyMsg = '';
  buySuccess = false;

  // ── Review modal ──────────────────────────────────────────────────────
  reviewModalVisible = false;
  reviewProduct: any = null;
  reviewRating = 0;
  reviewComment = '';
  reviewLoading = false;
  reviewMsg = '';

  // ── Reclamation ───────────────────────────────────────────────────────
  reclamationSujet = '';
  reclamationDescription = '';
  reclamationLoading = false;
  reclamationMsg = '';

  constructor(
    private authService: AuthService,
    private productService: ProductApiService,
    private userService: UserService,
    private uploadService: UploadService,
    private returnsService: ReturnsService,
    private saleOrderService: SaleOrderService,
    private purchaseService: PurchaseService,
    private reviewService: ReviewService,
    private cdr: ChangeDetectorRef,
    private reclamationService: ReclamationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadUserPurchases();
    this.loadRetours();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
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

  // Products that have NOT been approved/returned
  get activeUserProducts(): UserProduct[] {
    // Get productIds that have an approved return
    const approvedReturnProductIds = new Set(
      this.retours
        .filter(r => r.etat === 'VALIDE')
        .map(r => r.userProductId)
    );
    let products = this.userProducts.filter(p => !approvedReturnProductIds.has(p.productId));
    // Apply search
    if (this.productSearch.trim()) {
      const q = this.productSearch.toLowerCase();
      products = products.filter(p =>
        p.productName.toLowerCase().includes(q) ||
        p.productCode.toLowerCase().includes(q)
      );
    }
    // Apply sort by date
    return products.sort((a, b) => {
      const diff = new Date(a.dateAcquired).getTime() - new Date(b.dateAcquired).getTime();
      return this.productSortDir === 'desc' ? -diff : diff;
    });
  }

  get filteredRetours(): RetourProduit[] {
    let list = this.retourFilter === 'TOUS'
      ? this.retours
      : this.retours.filter(r => r.etat === this.retourFilter as any);
    // Apply search
    if (this.retourSearch.trim()) {
      const q = this.retourSearch.toLowerCase();
      list = list.filter(r =>
        r.productName.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    }
    // Apply sort by date
    return list.sort((a, b) => {
      const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
      return this.retourSortDir === 'desc' ? -diff : diff;
    });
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
  loadUserPurchases(): void {
    if (!this.currentUser) return;
    this.purchaseService.getUserPurchases(this.currentUser.id).subscribe({
      next: (purchases) => {
        this.purchases = purchases;
        this.userProducts = purchases.map(p => ({
          id: p.id,
          productId: p.productId,
          productName: p.productName,
          productCode: p.productCode,
          serial: p.serialNumber,
          dateAcquired: p.purchaseDate,
          prix: p.pricePaid
        }));
        // Load product images from catalog
        this.productService.getAll().subscribe({
          next: (catalog) => {
            this.userProducts = this.userProducts.map(up => {
              const found = catalog.find(c => c.id === up.productId);
              return found ? { ...up, imageUrl: found.imageUrl } : up;
            });
            this.cdr.markForCheck();
          },
          error: () => this.cdr.markForCheck()
        });
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading purchases:', err);
        this.userProducts = [];
        this.cdr.markForCheck();
      }
    });
  }

  loadRetours(): void {
    if (!this.currentUser) return;
    this.returnsService.getAll().subscribe({
      next: (allReturns: any[]) => {
        const myReturns = allReturns.filter(r => r.clientId === this.currentUser!.id);
        this.retours = myReturns.map(r => ({
          id: r.id,
          userProductId: r.productId,   // real productId for matching
          productName: r.productNom || r.productName || `Produit #${r.productId}`,
          description: r.raison || '',
          photoUrl: r.imageRetourUrl,
          date: r.dateCreation ? r.dateCreation.split('T')[0] : '',
          etat: this.mapStatus(r.etatTraitement),
          decision: undefined,
          history: []
        }));
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading retours:', err);
        this.retours = [];
        this.cdr.markForCheck();
      }
    });
  }

  private mapStatus(status: string): 'EN_ATTENTE' | 'EN_COURS' | 'VALIDE' | 'REJETE' {
    const map: Record<string, 'EN_ATTENTE' | 'EN_COURS' | 'VALIDE' | 'REJETE'> = {
      'INITIE': 'EN_ATTENTE',
      'EN_ATTENTE_QUALITE': 'EN_ATTENTE',
      'APPROUVE': 'VALIDE',
      'REJETE': 'REJETE',
      'TRAITE': 'VALIDE'
    };
    return map[status] ?? 'EN_ATTENTE';
  }
  
  // ── Catalog methods ───────────────────────────────────────────────────
  showCatalog(): void {
    this.view = 'catalog';
    this.loadCatalog();
  }

  loadCatalog(): void {
    this.loadingCatalog = true;
    this.cdr.markForCheck();
    this.productService.getAll().subscribe({
      next: (products) => {
        this.catalogProducts = products;
        this.loadingCatalog = false;
        this.cdr.markForCheck();
        // Load reviews for each product
        products.forEach(p => { if (p.id) this.loadProductReviews(p.id); });
      },
      error: () => {
        this.catalogProducts = [];
        this.loadingCatalog = false;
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
      error: () => {
        this.productReviews.set(productId, []);
      }
    });
  }

  openBuyModal(product: any): void {
    if (!this.currentUser) {
      this.buyMsg = '❌ Vous devez être connecté pour acheter.';
      return;
    }
    this.buyModalProduct = product;
    this.buyModalVisible = true;
    this.buyLoading = false;
    this.buyMsg = '';
    this.buySuccess = false;
    this.cdr.markForCheck();
  }

  closeBuyModal(): void {
    this.buyModalVisible = false;
    this.buyModalProduct = null;
    this.buyLoading = false;
    this.buyMsg = '';
    if (this.buySuccess) {
      this.view = 'mes-produits';
    }
    this.buySuccess = false;
    this.cdr.markForCheck();
  }

  confirmBuy(): void {
    if (!this.buyModalProduct || !this.currentUser) return;
    this.buyLoading = true;
    this.buyMsg = '';
    this.cdr.markForCheck();

    this.purchaseService.createPurchase(
      this.currentUser.id,
      this.buyModalProduct.id,
      this.buyModalProduct.prix || 0
    ).subscribe({
      next: () => {
        this.buyLoading = false;
        this.buySuccess = true;
        this.cdr.markForCheck();
        // Reload data in background
        this.loadUserPurchases();
        this.loadCatalog();
      },
      error: (err) => {
        this.buyLoading = false;
        const msg = err?.error?.message || err?.message || 'Erreur lors de l\'achat.';
        this.buyMsg = '❌ ' + msg;
        this.cdr.markForCheck();
      }
    });
  }

  // Keep for backward compatibility
  buyFromCatalog(product: any): void {
    this.openBuyModal(product);
  }

  // ── Review modal ──────────────────────────────────────────────────────
  openReviewModal(p: any): void {
    this.reviewProduct = p;
    this.reviewRating = 0;
    this.reviewComment = '';
    this.reviewMsg = '';
    this.reviewLoading = false;
    this.reviewModalVisible = true;
    this.cdr.markForCheck();
  }

  closeReviewModal(): void {
    this.reviewModalVisible = false;
    this.reviewProduct = null;
    this.cdr.markForCheck();
  }

  submitReview(): void {
    if (!this.reviewProduct || this.reviewRating === 0 || !this.currentUser) return;
    this.reviewLoading = true;
    this.reviewMsg = '';
    this.cdr.markForCheck();

    this.reviewService.addReview(
      this.currentUser.id,
      this.reviewProduct.productId,
      this.reviewRating,
      this.reviewComment.trim()
    ).subscribe({
      next: () => {
        this.reviewLoading = false;
        this.reviewMsg = '✅ Votre avis a été publié avec succès.';
        this.cdr.markForCheck();
        setTimeout(() => { this.closeReviewModal(); }, 1500);
      },
      error: (err) => {
        this.reviewLoading = false;
        this.reviewMsg = '❌ ' + (err?.error?.message || 'Erreur lors de la publication.');
        this.cdr.markForCheck();
      }
    });
  }
  
  getStars(productId: number): string {
    const reviews = this.productReviews.get(productId) || [];
    if (reviews.length === 0) return '☆☆☆☆☆';
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const full = Math.floor(avg);
    const half = avg - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
  }

  getAvgRating(productId: number): number {
    const reviews = this.productReviews.get(productId) || [];
    if (reviews.length === 0) return 0;
    return Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10;
  }

  getReviewCount(productId: number): number {
    return (this.productReviews.get(productId) || []).length;
  }

  // ── Modal control ─────────────────────────────────────────────────────
  openModal(type: ActiveModal): void {
    this.activeModal = type;
    if (type === 'créer-retour') this.resetReturnForm();
    if (type === 'créer-reclamation') {
      this.reclamationSujet = '';
      this.reclamationDescription = '';
      this.reclamationMsg = '';
      this.reclamationLoading = false;
    }
  }

  closeModal(): void {
    this.activeModal = null;
  }

  submitReclamation(): void {
    if (!this.reclamationSujet.trim() || !this.reclamationDescription.trim()) {
      this.reclamationMsg = '❌ Veuillez remplir le sujet et la description.';
      return;
    }
    if (!this.currentUser) return;
    this.reclamationLoading = true;
    this.reclamationMsg = '';
    this.reclamationService.create(this.currentUser.id, this.reclamationSujet.trim(), this.reclamationDescription.trim()).subscribe({
      next: () => {
        this.reclamationMsg = '✅ Réclamation soumise avec succès. Le service qualité vous répondra bientôt.';
        this.reclamationLoading = false;
        this.cdr.markForCheck();
        setTimeout(() => { this.closeModal(); }, 2000);
      },
      error: (err) => {
        console.error('Reclamation error:', err);
        this.reclamationMsg = '❌ Erreur lors de la soumission. Veuillez réessayer.';
        this.reclamationLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // ── Detail navigation ─────────────────────────────────────────────────
  openDetail(r: RetourProduit): void {
    this.selectedRetour = r;
    this.view = 'detail-retour';
  }

  openReturnFromProduct(p: UserProduct): void {
    // Check if user actually purchased this product
    if (!this.currentUser) return;
    
    const hasPurchased = this.purchases.some(purchase => purchase.productId === p.productId);
    if (!hasPurchased) {
      alert('Vous ne pouvez créer un retour que pour les produits que vous avez achetés.');
      return;
    }
    
    this.openModal('créer-retour');
    this.returnProductId = p.id;
  }

  // ── Acquire product (removed - now using catalog) ────────────────────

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
      this.cdr.detectChanges();
      return;
    }

    if (!this.currentUser) {
      this.returnMsg = 'Vous devez être connecté.';
      this.cdr.detectChanges();
      return;
    }

    // Find the selected userProduct to get the real productId
    const userProduct = this.userProducts.find(p => p.id === Number(this.returnProductId));
    if (!userProduct) {
      this.returnMsg = 'Produit invalide.';
      this.cdr.detectChanges();
      return;
    }

    const doCreate = (imageUrl?: string) => {
      const payload: any = {
        produit: { id: userProduct.productId },
        client: { id: this.currentUser!.id },
        raison: this.returnDescription
      };
      if (imageUrl) payload.imageRetourUrl = imageUrl;

      this.returnsService.create(payload).subscribe({
        next: () => {
          this.returnMsg = '✅ Retour soumis avec succès.';
          this.returnLoading = false;
          this.cdr.detectChanges();
          this.loadRetours();
          setTimeout(() => { this.closeModal(); this.view = 'mes-retours'; }, 1400);
        },
        error: (err) => {
          console.error('Error creating return:', err);
          this.returnMsg = '❌ Erreur lors de la soumission. Veuillez réessayer.';
          this.returnLoading = false;
          this.cdr.detectChanges();
        }
      });
    };

    this.returnLoading = true;
    this.returnMsg = '';
    this.cdr.detectChanges();

    if (this.returnFile) {
      this.uploadService.upload(this.returnFile).subscribe({
        next: res => doCreate(res.url || '/api/uploads/files/' + res.filename),
        error: () => {
          this.returnMsg = '❌ Erreur lors de l\'upload de la photo.';
          this.returnLoading = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      doCreate();
    }
  }
}