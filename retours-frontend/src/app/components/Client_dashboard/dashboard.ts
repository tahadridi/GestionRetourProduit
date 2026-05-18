import { Component, ElementRef, OnInit, ViewChild, ChangeDetectorRef, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserService } from '../../services/user.service';
import { User } from '../../models';
import { ProductApiService, ProductDTO } from '../../services/product-api.service';
import { UploadService } from '../../services/upload.service';
import { ReturnsService } from '../../services/returns.service';
import { SaleOrderService } from '../../services/sale-order.service';
import { PurchaseService, Purchase } from '../../services/purchase.service';
import { ReviewService, ProductReview } from '../../services/review.service';
import { ReclamationService, ReclamationDTO } from '../../services/reclamation.service';
import { NotificationService, NotificationDTO } from '../../services/notification.service';

interface UserProduct {
  id: number; productId: number; productName: string; productCode: string;
  serial?: string; dateAcquired: string; imageUrl?: string; prix?: number;
}

interface RetourProduit {
  id: number; userProductId: number; productName: string; description: string;
  photoUrl?: string; date: string;
  etat: 'EN_ATTENTE' | 'EN_COURS' | 'VALIDE' | 'REJETE';
  decision?: string; history?: { date: string; action: string }[];
  qualityMessages?: QualityMessage[];
}

interface QualityMessage {
  id: number;
  retourId: number;
  description: string;
  gravite: 'BASSE' | 'MOYENNE' | 'HAUTE' | 'CRITIQUE';
  messageClient: string;
  dateCreation: string;
}

type ActiveView = 'home' | 'mes-produits' | 'mes-retours' | 'detail-retour' | 'catalog' | 'mes-reclamations';
type ActiveModal = null | 'créer-retour' | 'créer-reclamation';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, HttpClientModule],
  template: `
<div class="app-shell">
  <aside class="sidebar">
    <div class="sidebar-header">
      <div class="sidebar-brand-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18"/><path d="M3 6h18"/><path d="M3 18h18"/></svg>
      </div>
      <div class="sidebar-brand-text">
        <div class="brand-name">Client Portal</div>
        <div class="brand-tag">Espace Client</div>
      </div>
    </div>
    <div class="nav-divider" style="margin: 0.5rem 1rem; height: 2px; background: #E5E7EB;"></div>
    <nav class="sidebar-nav">
      <div class="nav-section">MENU PRINCIPAL</div>
      <button class="nav-item" [class.active]="view === 'home'" (click)="view = 'home'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
        <span>Tableau de bord</span>
      </button>
      <button class="nav-item" [class.active]="view === 'mes-produits'" (click)="view = 'mes-produits'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        <span>Mes produits</span>
        <span class="nav-badge" *ngIf="activeUserProducts.length > 0">{{ activeUserProducts.length }}</span>
      </button>
      <button class="nav-item" [class.active]="view === 'mes-retours'" (click)="view = 'mes-retours'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
        <span>Mes retours</span>
        <span class="nav-badge alert" *ngIf="pendingCount > 0">{{ pendingCount }}</span>
      </button>
      <button class="nav-item" [class.active]="view === 'mes-reclamations'" (click)="view = 'mes-reclamations'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span>Réclamations</span>
      </button>
      
      <div class="nav-divider"></div>
      <div class="nav-section">ACTIONS RAPIDES</div>
      <button class="nav-item action" (click)="openModal('créer-retour')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        <span>Nouveau retour</span>
      </button>
      <button class="nav-item action accent" (click)="showCatalog()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        <span>Catalogue</span>
      </button>
    </nav>
    <div class="sidebar-footer">
      <div class="user-card" *ngIf="currentUser">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-details">
          <span class="user-name">{{ currentUser.nom }}</span>
          <span class="user-role">Client</span>
        </div>
      </div>
      <button class="logout-btn" (click)="logout()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Déconnexion
      </button>
    </div>
  </aside>

  <main class="main">
    <header class="top-bar">
      <div class="topbar-left">
        <div class="topbar-icon" [ngSwitch]="headerConfig.icon">
          <svg *ngSwitchCase="'grid'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          <svg *ngSwitchCase="'package'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
          <svg *ngSwitchCase="'refresh-cw'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
          <svg *ngSwitchCase="'file-text'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          <svg *ngSwitchCase="'shopping-cart'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <svg *ngSwitchCase="'message-square'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </div>
        <div>
          <div class="topbar-kicker">{{ headerConfig.kicker }}</div>
          <p class="breadcrumb breadcrumb-strong">Home <span>›</span> <span [innerHTML]="headerConfig.breadcrumb"></span></p>
        </div>
      </div>
      <div class="top-actions">
        <button *ngIf="view === 'mes-produits'" class="btn-primary" (click)="showCatalog()" style="padding: 0.4rem 0.8rem; font-size: 12px; height: 32px">
          Acquérir un produit
        </button>
        <button *ngIf="view === 'mes-retours'" class="btn-primary" (click)="openModal('créer-retour')" style="padding: 0.4rem 0.8rem; font-size: 12px; height: 32px">
          Nouveau retour
        </button>

        <button class="top-btn" (click)="view = 'mes-reclamations'" [class.active]="view === 'mes-reclamations'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span>Réclamations</span>
        </button>
        <button class="top-btn icon-btn" type="button" aria-label="Rechercher">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </button>
        <div style="position:relative">
          <button class="top-btn icon-btn notif-btn" type="button" aria-label="Notifications" (click)="$event.stopPropagation(); toggleNotif()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            <span class="nav-badge" *ngIf="notifUnreadCount > 0">{{ notifUnreadCount }}</span>
          </button>
          <div class="client-notif-dropdown" *ngIf="showNotif" (click)="$event.stopPropagation()">
            <div class="notif-title">Notifications</div>
            <div *ngIf="notifications.length === 0" class="notif-empty">Aucune notification</div>
            <div *ngFor="let n of notifications" class="client-notif-item" [class.unread]="!n.lu" (click)="markRead(n)">
              <div class="cni-body">
                <div class="cni-text">{{ n.titre }}</div>
                <div class="cni-meta">{{ n.message | slice:0:80 }} · {{ n.dateCreation | date:'dd MMM HH:mm' }}</div>
              </div>
              <div class="notif-new" *ngIf="!n.lu">Non lu</div>
            </div>
          </div>
        </div>
        <button class="top-btn avatar-btn" type="button" aria-label="Utilisateur">
          {{ initials }}
        </button>
      </div>
    </header>

    <div *ngIf="view === 'home'" class="page-home">
      <div class="kpi-grid">
        <div class="kpi-card primary">
          <div class="kpi-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
          </div>
          <div class="kpi-data">
            <span class="kpi-value">{{ activeUserProducts.length }}</span>
            <span class="kpi-label">Produits actifs</span>
          </div>
          <div class="kpi-trend" *ngIf="activeUserProducts.length > 0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon blue">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
          </div>
          <div class="kpi-data">
            <span class="kpi-value">{{ retours.length }}</span>
            <span class="kpi-label">Total retours</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon amber">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="kpi-data">
            <span class="kpi-value">{{ pendingCount }}</span>
            <span class="kpi-label">En attente</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon green">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div class="kpi-data">
            <span class="kpi-value">{{ validatedCount }}</span>
            <span class="kpi-label">Validés</span>
          </div>
        </div>
      </div>
      <div class="quick-actions">
        <h3 class="section-title">Actions rapides</h3>
        <div class="action-cards">
          <button class="action-card featured" (click)="showCatalog()">
            <div class="action-bg">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            </div>
            <div class="action-content">
              <strong>Acquérir un produit</strong>
              <span>Parcourir le catalogue et effectuer un achat</span>
            </div>
            <svg class="action-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>
          <button class="action-card" (click)="openModal('créer-retour')">
            <div class="action-bg light">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
            </div>
            <div class="action-content">
              <strong>Créer un retour</strong>
              <span>Déclarer un problème sur un produit</span>
            </div>
          </button>
          <button class="action-card" (click)="openModal('créer-reclamation')">
            <div class="action-bg light">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <div class="action-content">
              <strong>Réclamation</strong>
              <span>Contacter le service qualité</span>
            </div>
          </button>
        </div>
      </div>
      <section *ngIf="retours.length > 0" class="data-section">
        <div class="section-header">
          <div>
            <h3 class="section-title">Retours récents</h3>
            <p class="section-subtitle">Dernières demandes de retour enregistrées</p>
          </div>
          <button class="btn-text" (click)="view = 'mes-retours'">Voir tout</button>
        </div>
        <div class="data-table">
          <div class="table-header">
            <span>Produit</span><span>Description</span><span>Date</span><span>Statut</span><span></span>
          </div>
          <div class="table-body">
            <div class="table-row" *ngFor="let r of retours.slice(0, 5)" (click)="openDetail(r)">
              <div class="td-product">
                <div class="td-product-icon">
                  <img *ngIf="getRetourImage(r)" [src]="getRetourImage(r)" [alt]="r.productName" style="width:100%;height:100%;object-fit:cover;border-radius:6px" />
                  <div *ngIf="!getRetourImage(r)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
                  </div>
                </div>
                <span>{{ r.productName }}</span>
              </div>
              <span class="td-desc">{{ r.description | slice:0:55 }}{{ r.description.length > 55 ? '...' : '' }}</span>
              <span class="td-date">{{ r.date | date:'dd MMM yyyy HH:mm' }}</span>
              <span class="status-pill" [ngClass]="etatClass(r.etat)">{{ etatLabel(r.etat) }}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="td-arrow"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
          </div>
        </div>
      </section>
      <section *ngIf="reclamations.length > 0" class="data-section">
        <div class="section-header">
          <div>
            <h3 class="section-title">Mes réclamations</h3>
            <p class="section-subtitle">Réclamations envoyées et réponses du service qualité</p>
          </div>
          <button class="btn-text" (click)="openModal('créer-reclamation')">Nouvelle →</button>
        </div>
        <div class="data-table">
          <div class="table-header">
            <span>Sujet</span><span>Date</span><span>Statut</span><span>Réponse</span><span></span>
          </div>
          <div class="table-body">
            <div class="table-row" *ngFor="let rec of reclamations">
              <span style="font-weight:600">{{ rec.sujet }}</span>
              <span>{{ rec.dateCreation | date:'dd/MM/yy HH:mm' }}</span>
              <span class="status-pill" [ngClass]="{ 'badge-ok': rec.statut === 'RESOLUE', 'badge-in-progress': rec.statut === 'EN_COURS', 'badge-pending': rec.statut === 'OUVERTE', 'badge-rejected': rec.statut === 'FERMEE' }">{{ rec.statut }}</span>
              <span class="td-desc">{{ rec.reponse && rec.reponse.length > 0 ? (rec.reponse | slice:0:80) : 'Aucune réponse pour le moment' }}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="td-arrow"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
          </div>
        </div>
      </section>
      <section *ngIf="reclamations.length === 0" class="data-section">
        <div class="empty-panel">
          <div class="empty-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <h4>Aucune réclamation</h4>
          <p>Vous n'avez pas encore soumis de réclamation au service qualité.</p>
          <button class="btn-primary" (click)="openModal('créer-reclamation')">Soumettre une réclamation</button>
        </div>
      </section>
      <section *ngIf="retours.length === 0" class="data-section">
        <div class="empty-panel">
          <div class="empty-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
          </div>
          <h4>Aucun retour enregistré</h4>
          <p>Vous n'avez pas encore soumis de demande de retour.</p>
          <button class="btn-primary" (click)="openModal('créer-retour')">Créer mon premier retour</button>
        </div>
      </section>
    </div>
    <div *ngIf="view === 'mes-produits'" class="page-products">
      <div class="toolbar" *ngIf="userProducts.length > 0">
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Rechercher par nom, code ou série..." [(ngModel)]="productSearch" />
        </div>
        <button class="sort-toggle" (click)="productSortDir = productSortDir === 'desc' ? 'asc' : 'desc'">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="9" y2="18"/></svg>
          {{ productSortDir === 'desc' ? 'Plus récent' : 'Plus ancien' }}
        </button>
      </div>
      <div *ngIf="activeUserProducts.length === 0 && userProducts.length === 0" class="empty-panel">
        <div class="empty-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
        </div>
        <h4>Aucun produit enregistré</h4>
        <p>Commencez par acquérir un produit depuis notre catalogue.</p>
        <button class="btn-primary" (click)="showCatalog()">Voir le catalogue</button>
      </div>
      <div *ngIf="activeUserProducts.length === 0 && userProducts.length > 0" class="empty-panel">
        <div class="empty-icon green">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <h4>Tous les produits retournés</h4>
        <p>Vous avez retourné tous vos produits. Acquérez-en de nouveaux.</p>
        <button class="btn-primary" (click)="showCatalog()">Nouveau produit</button>
      </div>
      <div class="products-grid" *ngIf="activeUserProducts.length > 0">
        <div class="product-card" *ngFor="let p of activeUserProducts">
          <div class="product-image" [style.background-image]="p.imageUrl ? 'url(' + p.imageUrl + ')' : 'none'" [class.no-image]="!p.imageUrl">
            <div *ngIf="!p.imageUrl" class="product-image-placeholder">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
            </div>
          </div>
          <div class="product-info">
            <div class="product-header">
              <div>
                <h4 class="product-title">{{ p.productName }}</h4>
                <span class="product-code">{{ p.productCode }}</span>
              </div>
              <span class="product-price" *ngIf="p.prix">{{ p.prix | number:'1.2-2' }} TND</span>
            </div>
            <div class="product-meta">
              <div class="meta-item" *ngIf="p.serial">
                <span class="meta-label">N° série</span>
                <span class="meta-value mono">{{ p.serial }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Acquis le</span>
                <span class="meta-value">{{ p.dateAcquired | date:'dd MMM yyyy' }}</span>
              </div>
            </div>
            <div class="product-actions">
              <button class="btn-outline" (click)="openReturnFromProduct(p)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
                Retour
              </button>
              <button class="btn-outline secondary" (click)="openReviewModal(p)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                Avis
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="view === 'mes-retours'" class="page-retours">
      <div class="filter-bar">
        <button class="filter-tab" [class.active]="retourFilter === 'TOUS'" (click)="retourFilter = 'TOUS'">
          Tous <span class="filter-count">{{ retours.length }}</span>
        </button>
        <button class="filter-tab" [class.active]="retourFilter === 'EN_ATTENTE'" (click)="retourFilter = 'EN_ATTENTE'">
          En attente <span class="filter-count">{{ countByEtat('EN_ATTENTE') }}</span>
        </button>
        <button class="filter-tab" [class.active]="retourFilter === 'EN_COURS'" (click)="retourFilter = 'EN_COURS'">
          En cours <span class="filter-count">{{ countByEtat('EN_COURS') }}</span>
        </button>
        <button class="filter-tab" [class.active]="retourFilter === 'VALIDE'" (click)="retourFilter = 'VALIDE'">
          Validés <span class="filter-count">{{ countByEtat('VALIDE') }}</span>
        </button>
        <button class="filter-tab" [class.active]="retourFilter === 'REJETE'" (click)="retourFilter = 'REJETE'">
          Rejetés <span class="filter-count">{{ countByEtat('REJETE') }}</span>
        </button>
      </div>
      <div class="toolbar">
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Rechercher..." [(ngModel)]="retourSearch" />
        </div>
        <button class="sort-toggle" (click)="retourSortDir = retourSortDir === 'desc' ? 'asc' : 'desc'">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="9" y2="18"/></svg>
          {{ retourSortDir === 'desc' ? 'Plus récent' : 'Plus ancien' }}
        </button>
      </div>
      <div *ngIf="filteredRetours.length === 0" class="empty-panel">
        <div class="empty-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
        </div>
        <h4>Aucun retour trouvé</h4>
        <p>Aucune demande ne correspond à vos critères de recherche.</p>
      </div>
      <div class="data-table" *ngIf="filteredRetours.length > 0">
        <div class="table-header">
          <span>Produit</span><span>Description</span><span>Date</span><span>Statut</span><span></span>
        </div>
        <div class="table-body">
          <div class="table-row" *ngFor="let r of filteredRetours" (click)="openDetail(r)">
            <div class="td-product">
              <div class="td-product-icon">
                <img *ngIf="getRetourImage(r)" [src]="getRetourImage(r)" [alt]="r.productName" style="width:100%;height:100%;object-fit:cover;border-radius:6px" />
                <div *ngIf="!getRetourImage(r)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
                </div>
              </div>
              <span>{{ r.productName }}</span>
            </div>
            <span class="td-desc">{{ r.description | slice:0:50 }}{{ r.description.length > 50 ? '...' : '' }}</span>
            <span class="td-date">{{ r.date | date:'dd/MM/yy HH:mm' }}</span>
            <span class="status-pill" [ngClass]="etatClass(r.etat)">{{ etatLabel(r.etat) }}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="td-arrow"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
      </div>
    </div>
    <div *ngIf="view === 'mes-reclamations'" class="page-reclamations">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem">
        <div>
          <h1 style="font-size: 24px; font-weight: 700; color: var(--text); margin: 0">Mes réclamations</h1>
          <p style="font-size: 14px; color: var(--text-muted); margin: 4px 0 0">Suivi et historique de vos demandes</p>
        </div>
        <button class="btn-primary" (click)="openModal('créer-reclamation')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nouvelle réclamation
        </button>
      </div>

      <div class="filter-bar">
        <button class="filter-tab" [class.active]="reclamationFilter === 'TOUS'" (click)="reclamationFilter = 'TOUS'; updateReclamationsComputed()">
          Toutes <span class="filter-count">{{ reclamations.length }}</span>
        </button>
        <button class="filter-tab" [class.active]="reclamationFilter === 'OUVERTE'" (click)="reclamationFilter = 'OUVERTE'; updateReclamationsComputed()">
          Ouvertes <span class="filter-count">{{ reclamations.filter(r => r.statut === 'OUVERTE').length }}</span>
        </button>
        <button class="filter-tab" [class.active]="reclamationFilter === 'EN_COURS'" (click)="reclamationFilter = 'EN_COURS'; updateReclamationsComputed()">
          En cours <span class="filter-count">{{ reclamations.filter(r => r.statut === 'EN_COURS').length }}</span>
        </button>
        <button class="filter-tab" [class.active]="reclamationFilter === 'RESOLUE'" (click)="reclamationFilter = 'RESOLUE'; updateReclamationsComputed()">
          Résolues <span class="filter-count">{{ reclamations.filter(r => r.statut === 'RESOLUE').length }}</span>
        </button>
      </div>

      <div class="toolbar">
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Rechercher par sujet ou message..." [(ngModel)]="reclamationSearch" (ngModelChange)="updateReclamationsComputed()" />
        </div>
      </div>

      <div *ngIf="filteredReclamations.length === 0" class="empty-panel">
        <div class="empty-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </div>
        <h4>Aucune réclamation trouvée</h4>
        <p>Ajustez vos filtres ou soumettez une nouvelle demande.</p>
      </div>

      <div class="data-table" *ngIf="filteredReclamations.length > 0">
        <div class="table-header" style="grid-template-columns: 200px 1fr 140px 120px 32px">
          <span>Sujet</span><span>Dernier message</span><span>Date</span><span>Statut</span><span></span>
        </div>
        <div class="table-body">
          <div *ngFor="let rec of filteredReclamations" class="table-row-group">
            <div class="table-row" (click)="selectedClientReclamation = selectedClientReclamation === rec ? null : rec" 
                 [class.active]="selectedClientReclamation === rec"
                 style="grid-template-columns: 200px 1fr 140px 120px 32px">
              <span style="font-weight:700; color:var(--accent-main)">{{ rec.sujet }}</span>
              <span class="td-desc">{{ rec.description | slice:0:80 }}{{ rec.description.length > 80 ? '...' : '' }}</span>
              <span class="td-date">{{ rec.dateCreation | date:'dd MMM yyyy' }}</span>
              <span class="status-pill" [ngClass]="reclamationEtatClass(rec.statut)">{{ rec.statut }}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="td-arrow"
                   [style.transform]="selectedClientReclamation === rec ? 'rotate(90deg)' : 'rotate(0)'" style="transition: transform 0.2s">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
            
            <div *ngIf="selectedClientReclamation === rec" class="reclamation-expanded-content">
              <div class="reclamation-detail-grid">
                <div class="reclamation-msg-bubble client">
                  <div class="bubble-header">Votre message · {{ rec.dateCreation | date:'dd/MM/yy HH:mm' }}</div>
                  <div class="bubble-body">{{ rec.description }}</div>
                </div>
                
                <div class="reclamation-msg-bubble support" *ngIf="rec.reponse">
                  <div class="bubble-header">Réponse du Service Qualité</div>
                  <div class="bubble-body">{{ rec.reponse }}</div>
                </div>
                
                <div class="reclamation-msg-bubble support empty" *ngIf="!rec.reponse">
                  <div class="bubble-body">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:8px"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    En attente de réponse .
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div *ngIf="view === 'detail-retour' && selectedRetour" class="page-detail">
      <div class="detail-layout">
        <div class="detail-main">
          <div class="detail-card">
            <div class="detail-header">
              <div>
                <h2>{{ selectedRetour.productName }}</h2>
                <span class="status-pill lg" [ngClass]="etatClass(selectedRetour.etat)">{{ etatLabel(selectedRetour.etat) }}</span>
              </div>
              <div class="detail-meta">
                <span class="detail-date">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  {{ selectedRetour.date | date:'dd MMMM yyyy' }}
                </span>
              </div>
            </div>
            <div class="detail-section">
              <h5>Description de la demande</h5>
              <p class="detail-text">{{ selectedRetour.description }}</p>
            </div>
            <div class="detail-section" *ngIf="selectedRetour.decision">
              <h5>Décision du service qualité</h5>
              <div class="decision-box">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                {{ selectedRetour.decision }}
              </div>
            </div>
            <div class="detail-section" *ngIf="selectedRetour.photoUrl">
              <h5>Pièce jointe</h5>
              <img [src]="selectedRetour.photoUrl" alt="Preuve retour" class="detail-image" />
            </div>
          </div>
        </div>
        <div class="detail-side">
          <div class="detail-card">
            <h5>Message du service qualité</h5>
            <div class="timeline" *ngIf="selectedRetour.qualityMessages && selectedRetour.qualityMessages.length > 0">
              <div class="timeline-item" *ngFor="let message of selectedRetour.qualityMessages; let last = last" [class.last]="last">
                <div class="timeline-dot"></div>
                <div class="timeline-line" *ngIf="!last"></div>
                <div class="timeline-content">
                  <span class="timeline-action">{{ message.gravite }} - {{ message.description }}</span>
                  <span class="timeline-date">{{ message.dateCreation | date:'dd/MM/yyyy HH:mm' }}</span>
                  <p class="quality-message-text">{{ message.messageClient }}</p>
                </div>
              </div>
            </div>
            <div *ngIf="!selectedRetour.qualityMessages || selectedRetour.qualityMessages.length === 0" class="timeline-empty">
              Aucun message du service qualité pour le moment.
            </div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="view === 'catalog'" class="page-catalog">
      <div class="catalog-hero">
        <h1>Catalogue de produits</h1>
        <p>Découvrez notre sélection et acquérez vos produits en quelques clics</p>
      </div>
      <div *ngIf="loadingCatalog" class="loading-state">
        <div class="spinner"></div>
        <p>Chargement du catalogue...</p>
      </div>
      <div *ngIf="!loadingCatalog" class="catalog-grid">
        <div class="catalog-card" *ngFor="let product of catalogProducts">
          <div class="catalog-badges">
            <span *ngIf="(product.stockActuel || 0) <= 5 && (product.stockActuel || 0) > 0" class="badge-sale">PROMO -20%</span>
            <span *ngIf="(product.stockActuel || 0) === 0" class="badge-out">ÉPUISÉ</span>
          </div>
          <div class="catalog-image" [style.background-image]="product.imageUrl ? 'url(' + product.imageUrl + ')' : 'none'" [class.no-image]="!product.imageUrl">
            <div *ngIf="!product.imageUrl" class="catalog-image-placeholder">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
            </div>
          </div>
          <div class="catalog-body">
            <div class="catalog-price-block">
              <span class="catalog-price">{{ (product.prix || 0) | number:'1.2-2' }} TND</span>
              <span class="catalog-old-price" *ngIf="(product.stockActuel || 0) <= 5 && (product.stockActuel || 0) > 0">
                {{ ((product.prix || 0) * 1.2) | number:'1.2-2' }} TND
              </span>
            </div>
            <h3 class="catalog-title">{{ product.nom }}</h3>
            <div class="catalog-rating">
              <span class="stars">{{ getStars(product.id || 0) }}</span>
              <span class="rating-count" *ngIf="getReviewCount(product.id || 0) > 0">{{ getAvgRating(product.id || 0) }} ({{ getReviewCount(product.id || 0) }})</span>
            </div>
            <p class="catalog-desc">{{ product.description || 'Aucune description disponible' }}</p>
            <div class="catalog-stock" [class.low]="(product.stockActuel || 0) < 10">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
              {{ product.stockActuel || 0 }} unité(s) en stock
            </div>
            <button class="btn-buy" (click)="openBuyModal(product)" [disabled]="(product.stockActuel || 0) === 0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              {{ (product.stockActuel || 0) > 0 ? 'Acheter maintenant' : 'Indisponible' }}
            </button>
            <button class="reviews-toggle" (click)="toggleReviews(product.id || 0)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              {{ isReviewsExpanded(product.id || 0) ? 'Masquer les avis' : 'Voir les avis (' + getReviewCount(product.id || 0) + ')' }}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                   [style.transform]="isReviewsExpanded(product.id || 0) ? 'rotate(180deg)' : 'rotate(0)'"
                   style="transition:transform 0.2s;margin-left:auto">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>
            <div class="reviews-list" *ngIf="isReviewsExpanded(product.id || 0)">
              <div *ngIf="getReviewCount(product.id || 0) === 0" class="reviews-empty">
              </div>
              <div class="review-entry" *ngFor="let r of getProductReviews(product.id || 0)">
                <div class="review-top">
                  <div class="review-avatar">{{ getInitialsFromName(r.userName) }}</div>
                  <div class="review-info">
                    <span class="review-author">{{ r.userName }}</span>
                    <span class="review-stars">{{ starsFromRating(r.rating) }}</span>
                  </div>
                  <span class="review-date">{{ r.reviewDate | date:'dd/MM/yyyy' }}</span>
                </div>
                <p class="review-text" *ngIf="r.comment">{{ r.comment }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div *ngIf="!loadingCatalog && catalogProducts.length === 0" class="empty-panel">
        <div class="empty-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
        </div>
        <h4>Catalogue vide</h4>
        <p>Aucun produit n'est disponible pour le moment.</p>
      </div>
    </div>
  </main>
</div>

<!-- MODAL : Créer un retour -->
<div *ngIf="activeModal === 'créer-retour'" class="modal-overlay" (click)="closeModal()">
  <div class="modal-panel" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <div class="modal-title">
        <div class="modal-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>
        </div>
        <span>Créer un retour</span>
      </div>
      <button class="modal-close" (click)="closeModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <label>Produit concerné <span class="required">*</span></label>
        <select [(ngModel)]="returnProductId" class="form-select">
          <option value="">— Sélectionnez un produit —</option>
          <option *ngFor="let p of activeUserProducts" [value]="p.id">{{ p.productName }} ({{ p.productCode }})</option>
        </select>
        <div *ngIf="activeUserProducts.length === 0" class="form-hint warn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Aucun produit enregistré. <button class="link-btn" (click)="showCatalog()">Voir le catalogue</button>
        </div>
      </div>
      <div class="form-group">
        <label>Description / Raison <span class="required">*</span></label>
        <textarea [(ngModel)]="returnDescription" rows="4" placeholder="Décrivez précisément le problème rencontré..."></textarea>
      </div>
      <div class="form-group">
        <label>Photo de preuve</label>
        <div class="file-upload" (click)="returnFileInput.click()">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          <span *ngIf="!returnFile">Cliquez pour télécharger une image</span>
          <span *ngIf="returnFile" class="file-name">{{ returnFile.name }}</span>
        </div>
        <input #returnFileInput type="file" accept="image/*" style="display:none" (change)="onReturnFile($event)" />
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-ghost" (click)="closeModal()">Annuler</button>
      <button class="btn-primary" (click)="submitReturn()" [disabled]="returnLoading || !returnProductId || !returnDescription">
        <svg *ngIf="!returnLoading" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        {{ returnLoading ? 'Traitement...' : 'Soumettre le retour' }}
      </button>
    </div>
    <div *ngIf="returnMsg" class="modal-alert" [class.success]="returnMsg.startsWith('✅')">{{ returnMsg }}</div>
  </div>
</div>

<!-- MODAL : Créer une réclamation -->
<div *ngIf="activeModal === 'créer-reclamation'" class="modal-overlay" (click)="closeModal()">
  <div class="modal-panel" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <div class="modal-title">
        <div class="modal-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </div>
        <span>Soumettre une réclamation</span>
      </div>
      <button class="modal-close" (click)="closeModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <label>Sujet <span class="required">*</span></label>
        <input class="form-input" [(ngModel)]="reclamationSujet" placeholder="Ex: Produit défectueux, retard de livraison..." />
      </div>
      <div class="form-group">
        <label>Description détaillée <span class="required">*</span></label>
        <textarea class="form-input" [(ngModel)]="reclamationDescription" rows="5" placeholder="Décrivez votre problème en détail..."></textarea>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-ghost" (click)="closeModal()">Annuler</button>
      <button class="btn-primary" (click)="submitReclamation()" [disabled]="reclamationLoading">
        <svg *ngIf="!reclamationLoading" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        {{ reclamationLoading ? 'Envoi...' : 'Soumettre' }}
      </button>
    </div>
    <div *ngIf="reclamationMsg" class="modal-alert" [class.success]="reclamationMsg.startsWith('✅')">{{ reclamationMsg }}</div>
  </div>
</div>

<!-- MODAL : Confirmer l'achat -->
<div *ngIf="buyModalVisible" class="modal-overlay" (click)="!buyLoading && closeBuyModal()">
  <div class="modal-panel buy-panel" (click)="$event.stopPropagation()">
    <div *ngIf="buySuccess" class="buy-success">
      <div class="success-icon">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <h3>Achat confirmé</h3>
      <p><strong>{{ buyModalProduct?.nom }}</strong> a été ajouté à vos produits.</p>
      <button class="btn-primary" (click)="closeBuyModal()">Voir mes produits</button>
    </div>
    <div *ngIf="!buySuccess">
      <div class="modal-header">
        <div class="modal-title">
          <div class="modal-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          </div>
          <span>Confirmer l'achat</span>
        </div>
        <button class="modal-close" (click)="closeBuyModal()" [disabled]="buyLoading">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="modal-body" *ngIf="buyModalProduct">
        <div class="buy-preview">
          <div class="buy-image" [style.background-image]="buyModalProduct.imageUrl ? 'url(' + buyModalProduct.imageUrl + ')' : 'none'" [class.no-img]="!buyModalProduct.imageUrl">
            <svg *ngIf="!buyModalProduct.imageUrl" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
          </div>
          <div class="buy-info">
            <div class="buy-name">{{ buyModalProduct.nom }}</div>
            <div class="buy-code">{{ buyModalProduct.code }}</div>
            <div class="buy-stock">{{ buyModalProduct.stockActuel }} unité(s) disponible(s)</div>
          </div>
        </div>
        <div class="buy-total">
          <span class="buy-total-label">Montant total</span>
          <span class="buy-total-value">{{ (buyModalProduct.prix || 0) | number:'1.2-2' }} TND</span>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn-ghost" (click)="closeBuyModal()" [disabled]="buyLoading">Annuler</button>
        <button class="btn-primary" (click)="confirmBuy()" [disabled]="buyLoading">
          <svg *ngIf="!buyLoading" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          {{ buyLoading ? 'Traitement...' : "Confirmer l'achat" }}
        </button>
      </div>
      <div *ngIf="buyMsg" class="modal-alert" [class.success]="buyMsg.startsWith('✅')">{{ buyMsg }}</div>
    </div>
  </div>
</div>

<!-- MODAL : Laisser un avis -->
<div *ngIf="reviewModalVisible" class="modal-overlay" (click)="closeReviewModal()">
  <div class="modal-panel" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <div class="modal-title">
        <div class="modal-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </div>
        <span>Évaluer — {{ reviewProduct?.productName }}</span>
      </div>
      <button class="modal-close" (click)="closeReviewModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <label>Note <span class="required">*</span></label>
        <div class="star-rating">
          <button *ngFor="let s of [1,2,3,4,5]" class="star-btn" [class.active]="reviewRating >= s" (click)="reviewRating = s">★</button>
          <span class="star-label" *ngIf="reviewRating > 0">{{ reviewRating }} / 5</span>
          <span class="star-label muted" *ngIf="reviewRating === 0">Cliquez pour noter</span>
        </div>
      </div>
      <div class="form-group">
        <label>Commentaire</label>
        <textarea class="form-input" [(ngModel)]="reviewComment" rows="3" placeholder="Partagez votre expérience avec ce produit..."></textarea>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-ghost" (click)="closeReviewModal()">Annuler</button>
      <button class="btn-primary" (click)="submitReview()" [disabled]="reviewLoading || reviewRating === 0">
        <svg *ngIf="!reviewLoading" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        {{ reviewLoading ? 'Publication...' : "Publier l'avis" }}
      </button>
    </div>
    <div *ngIf="reviewMsg" class="modal-alert" [class.success]="reviewMsg.startsWith('✅')">{{ reviewMsg }}</div>
  </div>
</div>
  `,
  styles: [`
    :host {
      --navy: #1e3a5f;
      --navy-dark: #152a45;
      --navy-light: #2a4a73;
      --navy-muted: #4a6fa5;
      --accent: #2563eb;
      --accent-main: #00008B;
      --accent-light: #3b82f6;
      --accent-bg: #eff6ff;
      --success: #059669;
      --success-bg: #ecfdf5;
      --warning: #d97706;
      --warning-bg: #fffbeb;
      --danger: #dc2626;
      --danger-bg: #fef2f2;
      --text: #1e293b;
      --text-muted: #64748b;
      --text-light: #94a3b8;
      --bg: #f8fafc;
      --bg-card: #ffffff;
      --border: #e2e8f0;
      --border-light: #f1f5f9;
      --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
      --shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
      --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
      --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
      --radius-sm: 6px;
      --radius: 10px;
      --radius-lg: 14px;
      --radius-xl: 18px;
      display: block;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background: #F9FAFB;
      min-height: 100vh;
      color: var(--text);
      -webkit-font-smoothing: antialiased;
    }

    .app-shell { display: flex; min-height: 100vh; background: #F9FAFB; overflow-x: hidden; }

    /* SIDEBAR */
    .sidebar {
      width: 280px; min-width: 280px; background: #FFFFFF; border-right: 1px solid #E5E7EB;
      display: flex; flex-direction: column; position: fixed;
      top: 0; left: 0; bottom: 0; z-index: 1200;
      transition: width 0.2s, min-width 0.2s;
      overflow: hidden;
      padding-top: 104px; /* space for fixed top-bar */
    }
    .sidebar-header {
      position: absolute; top: 36px; left: 12px; right: 12px; display:flex; gap:10px; align-items:center;
    }
    .sidebar-brand-icon { width:40px; height:40px; border-radius:8px; background: var(--accent-bg); display:flex;align-items:center;justify-content:center;color:var(--accent-main); }
    .sidebar-brand-text { display:flex; flex-direction:column; }
    .sidebar-brand-text .brand-name { font-weight:700; color:var(--accent-main); }
    .sidebar-brand-text .brand-tag { font-size:12px; color:#6B7280 }
    .sidebar-brand {
      display: flex; align-items: center; gap: 12px;
      padding: 0.55rem 1rem 0.75rem;
      border-bottom: 1px solid #E5E7EB;
    }
    .brand-icon {
      width: 36px; height: 36px; border-radius: var(--radius);
      background: rgba(255,255,255,0.1);
      display: flex; align-items: center; justify-content: center; color: white;
    }
    .brand-text { display: flex; flex-direction: column; gap: 1px; }
    .brand-name { font-size: 15px; font-weight: 700; color: var(--accent-main); letter-spacing: -0.3px; }
    .brand-tag { font-size: 11px; color: #6B7280; font-weight: 500; }

    .sidebar-nav {
      flex: 1 1 auto; min-height: 0;
      padding: 0.9rem 0.45rem 0.35rem;
      display: flex; flex-direction: column; gap: 2px;
      overflow-y: auto; overflow-x: hidden;
    }
    .nav-section {
      font-size: 10px; font-weight: 700; color: #9CA3AF;
      text-transform: uppercase; letter-spacing: 1.2px;
      padding: 0.35rem 0.55rem 0.2rem; margin-top: 0.45rem;
    }
    .nav-divider { height: 1px; background: #F1F5F9; margin: 0.45rem 0.35rem; }
    .nav-item {
      display: flex; align-items: center; gap: 9px;
      padding: 0.42rem 0.62rem; border-radius: var(--radius);
      font-size: 13.5px; font-weight: 500;
      color: #374151; background: none; border: none;
      cursor: pointer; text-align: left; transition: all 0.15s ease; position: relative;
    }
    .nav-item:hover { background: #F3F4F6; color: var(--accent-main); }
    .nav-item.active { background: #EFF6FF; color: var(--accent-main); font-weight: 600; }
    .nav-item.active::before {
      content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
      width: 3px; height: 20px; background: var(--accent-main); border-radius: 0 3px 3px 0;
    }
    .nav-item.action { color: #374151; }
    .nav-item.action.accent { background: rgba(0, 0, 139, 0.06); color: var(--accent-main); margin-top: 2px; }
    .nav-item.action.accent:hover { background: rgba(0, 0, 139, 0.09); }
    .nav-item svg { flex-shrink: 0; }
    .nav-badge {
      margin-left: auto; background: #EEF2FF; color: var(--accent-main);
      font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 20px;
    }
    .nav-badge.alert { background: #FEF2F2; color: #DC2626; }

    /* Client sidebar notification dropdown */
    /* Small anchored notifications dropdown with internal scroll */
    .client-notif-dropdown {
      position: absolute; right: 0; top: calc(100% + 8px); transform: none;
      width: 340px; max-height: 420px; background: white; border: 1px solid var(--border);
      border-radius: 10px; box-shadow: var(--shadow-lg); z-index: 1200;
      overflow-y: auto; -webkit-overflow-scrolling: touch;
    }
    .client-notif-dropdown .notif-title { padding: 12px 14px; font-weight: 700; color: #0F172A; border-bottom: 1px solid #F1F5F9; }
    .client-notif-item { display:flex; gap:10px; padding: 10px 12px; border-bottom: 1px solid #F8FAFF; cursor: pointer; }
    .client-notif-item:hover { background: #F8FAFF; }
    .client-notif-item.unread { background: #EFF6FF; }
    .notif-new {
      margin-left: 8px; background: var(--accent-main); color: white; font-size: 11px;
      font-weight: 700; padding: 4px 8px; border-radius: 12px; align-self: center;
    }
    .cni-body { display:flex; flex-direction:column; gap:4px; }
    .cni-text { font-size: 13px; font-weight: 600; color: #0F172A; }
    .cni-meta { font-size: 12px; color: #64748B; }

    .sidebar-footer {
      flex-shrink: 0;
      padding: 0.8rem 0.9rem calc(1rem + env(safe-area-inset-bottom));
      border-top: 1px solid #F1F5F9;
      display: flex; flex-direction: column; gap: 0.55rem;
      background: #FFFFFF; z-index: 1300; /* keep footer visible */
      box-shadow: 0 -6px 14px -10px rgba(2,6,23,0.12);
    }
    .user-card {
      display: flex; align-items: center; gap: 10px;
      padding: 0.45rem; border-radius: var(--radius);
      background: #fff;
    }
    .user-avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: var(--accent-main);
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 700; color: white; flex-shrink: 0;
    }
    .user-details { display: flex; flex-direction: column; gap: 1px; }
    .user-name { font-size: 13px; font-weight: 600; color: #0f172a; }
    .user-role { font-size: 11px; color: #6B7280; }
    .logout-btn {
      display: flex; align-items: center; gap: 8px;
      padding: 0.5rem 0.75rem; border-radius: var(--radius);
      font-size: 12.5px; font-weight: 500;
      color: #374151; background: none; border: none;
      cursor: pointer; transition: all 0.2s; width: 100%;
    }
    .logout-btn:hover { background: #FEF2F2; color: #DC2626; }

    /* MAIN */
    .main {
      flex: 1; overflow-y: auto; overflow-x: hidden;
      padding: calc(64px + 1rem) 2.5rem 1.25rem; min-height: 100vh; background: #F9FAFB;
      margin-left: 280px;
    }

    /* TOP BAR (fixed) */
    .top-bar {
      display: flex; justify-content: space-between; align-items: center;
      gap: 1rem; background: white;
      border: 1px solid #E5E7EB; border-radius: 0 0 12px 12px;
      padding: 0 1rem; position: fixed; top: 0; left: 280px; right: 0; z-index: 1100;
      box-shadow: var(--shadow-sm);
      height: 64px; align-items: center;
      will-change: transform; /* smoother overlay */
    }
    .topbar-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .topbar-icon {
      width: 44px; height: 44px; border-radius: 14px;
      background: var(--accent-bg); color: var(--accent-main);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .topbar-kicker {
      font-size: 11px; font-weight: 700; letter-spacing: 1px;
      text-transform: uppercase; color: #94A3B8; margin-bottom: 2px;
    }
    .top-bar h1 {
      font-size: 22px; font-weight: 700; color: var(--text);
      letter-spacing: -0.4px; margin: 0;
    }
    .breadcrumb { font-size: 13px; color: var(--text-light); margin: 0; }
    .breadcrumb-strong {
      color: var(--text);
      font-size: 15px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }
    .breadcrumb-strong span { color: var(--text-light); font-weight: 400; }
    .top-actions { display: flex; gap: 8px; align-items: center; }
    .top-btn {
      display: inline-flex; align-items: center; gap: 7px;
      background: var(--bg-card); border: 1px solid var(--border);
      padding: 0.5rem 1rem; border-radius: 12px;
      font-size: 13px; font-weight: 500; color: var(--text-muted);
      cursor: pointer; transition: all 0.15s; height:40px; align-items:center;
    }
    .top-btn.icon-btn { width: 42px; padding: 0; justify-content: center; }
    .top-btn.avatar-btn {
      width: 42px; padding: 0; justify-content: center;
      border-radius: 50%; background: #1D4ED8; border-color: #1D4ED8; color: white;
      font-size: 12px; font-weight: 700;
    }
    .top-btn:hover { border-color: var(--accent); color: var(--accent); box-shadow: var(--shadow-sm); background: var(--accent-bg); }
    .top-btn.avatar-btn:hover { background: #1D4ED8; border-color: #1D4ED8; color: white; box-shadow: none; }

    /* KPI CARDS */
    .kpi-grid {
      display: grid; grid-template-columns: repeat(4, 1fr);
      gap: 16px; margin-bottom: 1.5rem;
    }
    .kpi-card {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: 14px; padding: 1rem;
      display: flex; align-items: center; gap: 12px;
      transition: all 0.12s;
      min-height: 76px;
    }
    .kpi-card:hover { box-shadow: var(--shadow-md); border-color: var(--border-light); }
    .kpi-card.primary { background: var(--navy); border-color: var(--navy); color: white; }
    .kpi-card.primary .kpi-label { color: rgba(255,255,255,0.6); }
    .kpi-card.primary .kpi-value { color: white; }
    .kpi-icon {
      width: 44px; height: 44px; border-radius: 10px;
      background: var(--accent-bg); color: var(--accent);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .kpi-icon.blue { background: #dbeafe; color: #2563eb; }
    .kpi-icon.amber { background: #fef3c7; color: #d97706; }
    .kpi-icon.green { background: #d1fae5; color: #059669; }
    .kpi-card.primary .kpi-icon { background: rgba(255,255,255,0.12); color: white; }
    .kpi-data { display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .kpi-value {
      font-size: 20px; font-weight: 700; color: var(--text);
      line-height: 1; letter-spacing: -0.3px;
    }
    .kpi-label { font-size: 12.5px; color: var(--text-muted); font-weight: 500; }
    .kpi-trend { color: var(--success); display: flex; align-items: center; }

    /* QUICK ACTIONS */
    .quick-actions { margin-bottom: 2rem; }
    .section-title {
      font-size: 15px; font-weight: 700; color: var(--text);
      margin: 0 0 1rem; letter-spacing: -0.2px;
    }
    .action-cards {
      display: grid; grid-template-columns: 1fr 1fr 1fr;
      gap: 14px;
    }
    .action-card {
      display: flex; align-items: center; gap: 1rem;
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 1.1rem 1.25rem;
      cursor: pointer; text-align: left;
      transition: all 0.2s ease; position: relative; overflow: hidden;
    }
    .action-card:hover {
      border-color: var(--accent); box-shadow: var(--shadow-md);
      transform: translateY(-2px);
    }
    .action-card.featured {
      background: var(--navy); border-color: var(--navy); color: white;
    }
    .action-card.featured:hover { background: var(--navy-light); border-color: var(--navy-light); }
    .action-bg {
      width: 44px; height: 44px; border-radius: var(--radius);
      background: var(--accent-bg); color: var(--accent);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .action-bg.light { background: var(--border-light); color: var(--text-muted); }
    .action-card.featured .action-bg { background: rgba(255,255,255,0.12); color: white; }
    .action-content { flex: 1; display: flex; flex-direction: column; gap: 3px; }
    .action-content strong { font-size: 14px; font-weight: 600; color: var(--text); }
    .action-card.featured .action-content strong { color: white; }
    .action-content span { font-size: 12.5px; color: var(--text-muted); }
    .action-card.featured .action-content span { color: rgba(255,255,255,0.6); }
    .action-arrow { color: var(--text-light); flex-shrink: 0; transition: transform 0.2s; }
    .action-card:hover .action-arrow { transform: translateX(3px); color: var(--accent); }
    .action-card.featured .action-arrow { color: rgba(255,255,255,0.5); }

    /* DATA SECTIONS & TABLES */
    .data-section { margin-bottom: 2rem; }
    .section-header {
      display: flex; justify-content: space-between; align-items: flex-end;
      margin-bottom: 1rem;
    }
    .section-header .section-title { margin: 0; }
    .section-subtitle { font-size: 13px; color: var(--text-muted); margin: 4px 0 0; }
    .btn-text {
      font-size: 13px; color: var(--accent); background: none; border: none;
      cursor: pointer; font-weight: 600; padding: 0; transition: opacity 0.2s;
    }
    .btn-text:hover { opacity: 0.7; }

    .data-table {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-lg); overflow: hidden;
    }
    .table-header {
      display: grid; grid-template-columns: 180px 1fr 110px 120px 32px;
      gap: 12px; padding: 0.7rem 1.25rem;
      background: var(--border-light); border-bottom: 1px solid var(--border);
      font-size: 11px; font-weight: 700; color: var(--text-light);
      text-transform: uppercase; letter-spacing: 0.8px;
    }
    .table-body { display: flex; flex-direction: column; }
    .table-row {
      display: grid; grid-template-columns: 180px 1fr 110px 120px 32px;
      gap: 12px; align-items: center;
      padding: 0.9rem 1.25rem;
      border-bottom: 1px solid var(--border-light);
      cursor: pointer; transition: all 0.15s;
    }
    .table-row:last-child { border-bottom: none; }
    .table-row:hover { background: var(--accent-bg); }
    .td-product {
      display: flex; align-items: center; gap: 10px;
      font-size: 13.5px; font-weight: 600; color: var(--text);
    }
    .td-product-icon {
      width: 28px; height: 28px; border-radius: var(--radius-sm);
      background: var(--border-light); color: var(--text-muted);
      display: flex; align-items: center; justify-content: center;
    }
    .td-desc { font-size: 13px; color: var(--text-muted); }
    .td-date { font-size: 12.5px; color: var(--text-light); }
    .td-arrow { color: var(--text-light); transition: transform 0.2s; }
    .table-row:hover .td-arrow { transform: translateX(3px); color: var(--accent); }

    /* Status Pills */
    .status-pill {
      display: inline-flex; align-items: center;
      font-size: 11.5px; font-weight: 600;
      padding: 4px 12px; border-radius: 20px;
      letter-spacing: 0.3px; width: fit-content;
    }
    .status-pill.lg { font-size: 13px; padding: 6px 16px; }
    .badge-pending { background: var(--warning-bg); color: var(--warning); }
    .badge-in-progress { background: var(--accent-bg); color: var(--accent); }
    .badge-ok { background: var(--success-bg); color: var(--success); }
    .badge-rejected { background: var(--danger-bg); color: var(--danger); }

    /* EMPTY STATES */
    .empty-panel {
      display: flex; flex-direction: column; align-items: center;
      gap: 1rem; padding: 3.5rem 2rem;
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-lg); text-align: center;
    }
    .empty-icon {
      width: 64px; height: 64px; border-radius: 50%;
      background: var(--border-light); color: var(--text-light);
      display: flex; align-items: center; justify-content: center;
    }
    .empty-icon.green { background: var(--success-bg); color: var(--success); }
    .empty-panel h4 { font-size: 16px; font-weight: 600; color: var(--text); margin: 0; }
    .empty-panel p { font-size: 13.5px; color: var(--text-muted); margin: 0; max-width: 320px; }

    /* TOOLBAR */
    .toolbar {
      display: flex; align-items: center; gap: 12px;
      margin-bottom: 1.25rem; flex-wrap: wrap;
    }
    .search-box {
      display: flex; align-items: center; gap: 10px;
      background: var(--bg-card); border: 1.5px solid var(--border);
      border-radius: var(--radius); padding: 0.55rem 1rem;
      flex: 1; min-width: 260px; max-width: 400px;
      transition: all 0.2s;
    }
    .search-box:focus-within {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
    }
    .search-box svg { color: var(--text-light); flex-shrink: 0; }
    .search-box input {
      border: none; outline: none; font-size: 13.5px;
      font-family: inherit; color: var(--text);
      width: 100%; background: transparent;
    }
    .search-box input::placeholder { color: var(--text-light); }
    .sort-toggle {
      display: flex; align-items: center; gap: 7px;
      padding: 0.55rem 1rem; background: var(--bg-card);
      border: 1.5px solid var(--border); border-radius: var(--radius);
      font-size: 13px; font-weight: 500; color: var(--text-muted);
      cursor: pointer; transition: all 0.2s; white-space: nowrap;
    }
    .sort-toggle:hover { border-color: var(--accent); color: var(--accent); }

    /* FILTER BAR */
    .filter-bar {
      display: flex; gap: 4px; margin-bottom: 1.25rem;
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 4px; width: fit-content;
    }
    .filter-tab {
      display: flex; align-items: center; gap: 6px;
      padding: 0.45rem 0.9rem; border-radius: var(--radius-sm);
      font-size: 13px; font-weight: 500; color: var(--text-muted);
      background: none; border: none; cursor: pointer; transition: all 0.2s;
    }
    .filter-count {
      background: var(--border-light); border-radius: 20px;
      padding: 1px 6px; font-size: 11px; font-weight: 600; color: var(--text-muted);
    }
    .filter-tab.active { background: var(--navy); color: white; font-weight: 600; }
    .filter-tab.active .filter-count { background: rgba(255,255,255,0.2); color: white; }
    .filter-tab:hover:not(.active) { background: var(--border-light); color: var(--text); }

    /* PRODUCTS GRID */
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 14px;
    }
    .product-card {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-lg); overflow: hidden;
      display: flex; flex-direction: column;
      transition: all 0.25s ease;
    }
    .product-card:hover {
      transform: translateY(-4px); box-shadow: var(--shadow-lg);
      border-color: var(--border-light);
    }
    .product-image {
      width: 100%; aspect-ratio: 16 / 9; max-height: 180px;
      background-size: contain; background-repeat: no-repeat; background-position: center;
      background-color: transparent; position: relative;
    }
    .product-image.no-image { background-color: transparent; }
    .product-image-placeholder {
      width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
      color: var(--text-light);
    }
    .product-info {
      padding: 0.9rem 1rem 1rem;
      display: flex; flex-direction: column; gap: 0.7rem; flex: 1;
    }
    .product-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
    .product-title { font-size: 15px; font-weight: 600; color: var(--text); margin: 0; line-height: 1.3; }
    .product-code { font-size: 11.5px; color: var(--text-light); font-family: 'SF Mono', monospace; margin-top: 3px; }
    .product-price { font-size: 14px; font-weight: 700; color: var(--text); white-space: nowrap; }
    .product-meta { display: flex; flex-direction: column; gap: 6px; }
    .meta-item { display: flex; justify-content: space-between; align-items: center; }
    .meta-label { font-size: 12px; color: var(--text-light); }
    .meta-value { font-size: 12.5px; color: var(--text); font-weight: 500; }
    .meta-value.mono { font-family: 'SF Mono', monospace; }
    .product-actions {
      display: flex; gap: 8px; margin-top: auto; padding-top: 0.35rem;
    }
    .btn-outline {
      display: inline-flex; align-items: center; gap: 6px;
      background: var(--bg-card); border: 1.5px solid var(--border);
      color: var(--text-muted); font-size: 12.5px; font-weight: 600;
      padding: 0.42rem 0.75rem; border-radius: var(--radius-sm);
      cursor: pointer; transition: all 0.2s; flex: 1; justify-content: center;
    }
    .btn-outline:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-bg); }
    .btn-outline.secondary:hover { border-color: var(--warning); color: var(--warning); background: var(--warning-bg); }

    /* DETAIL VIEW */
    .btn-back {
      display: inline-flex; align-items: center; gap: 7px;
      font-size: 13.5px; font-weight: 500; color: var(--text-muted);
      background: var(--bg-card); border: 1px solid var(--border);
      cursor: pointer; padding: 0.5rem 1rem; border-radius: var(--radius);
      transition: all 0.2s;
    }
    .btn-back:hover { border-color: var(--accent); color: var(--accent); }
    .detail-layout {
      display: grid; grid-template-columns: 1fr 320px; gap: 20px;
    }
    .detail-card {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 1.5rem;
    }
    .detail-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      margin-bottom: 1.5rem; gap: 1rem;
    }
    .detail-header h2 { font-size: 20px; font-weight: 700; color: var(--text); margin: 0 0 10px; }
    .detail-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .detail-date {
      display: flex; align-items: center; gap: 6px;
      font-size: 13px; color: var(--text-muted);
    }
    .detail-section { margin-bottom: 1.5rem; }
    .detail-section h5 {
      font-size: 12px; font-weight: 700; color: var(--text-light);
      text-transform: uppercase; letter-spacing: 0.8px; margin: 0 0 10px;
    }
    .detail-text { font-size: 14px; color: var(--text-muted); line-height: 1.7; margin: 0; }
    .decision-box {
      display: flex; align-items: flex-start; gap: 10px;
      background: var(--accent-bg); border-left: 3px solid var(--accent);
      border-radius: 0 var(--radius) var(--radius) 0;
      padding: 0.85rem 1rem; font-size: 13.5px; color: var(--text); line-height: 1.6;
    }
    .decision-box svg { color: var(--accent); flex-shrink: 0; margin-top: 2px; }
    .detail-image {
      display: block;
      width: 100%;
      max-width: 100%;
      max-height: 320px;
      object-fit: contain;
      background: #ffffff;
      border-radius: var(--radius);
      border: 1px solid var(--border);
      padding: 0.5rem;
    }

    /* Timeline */
    .timeline { display: flex; flex-direction: column; gap: 0; }
    .timeline-item {
      display: flex; gap: 14px; position: relative; padding-bottom: 1.25rem;
    }
    .timeline-item.last { padding-bottom: 0; }
    .timeline-dot {
      width: 10px; height: 10px; border-radius: 50%;
      background: var(--accent); border: 2px solid var(--bg-card);
      outline: 1px solid var(--accent); flex-shrink: 0; margin-top: 5px; z-index: 2;
    }
    .timeline-line {
      position: absolute; left: 4px; top: 18px; bottom: 0;
      width: 2px; background: var(--border);
    }
    .timeline-content { display: flex; flex-direction: column; gap: 3px; }
    .timeline-action { font-size: 13.5px; font-weight: 600; color: var(--text); }
    .timeline-date { font-size: 12px; color: var(--text-light); }
    .timeline-empty { font-size: 13px; color: var(--text-light); font-style: italic; }

    /* CATALOG */
    .catalog-hero {
      margin-bottom: 2rem; padding-bottom: 1rem;
      border-bottom: 1px solid var(--border);
    }
    .catalog-hero h1 { font-size: 26px; font-weight: 700; color: var(--text); margin: 0 0 6px; }
    .catalog-hero p { font-size: 14px; color: var(--text-muted); margin: 0; }
    .loading-state {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; padding: 5rem; gap: 1rem;
    }
    .spinner {
      width: 36px; height: 36px;
      border: 3px solid var(--border); border-top-color: var(--accent);
      border-radius: 50%; animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .loading-state p { font-size: 14px; color: var(--text-muted); }

    .catalog-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 14px;
    }
    .catalog-card {
      background: var(--bg-card); border: 1px solid var(--border);
      border-radius: 16px; overflow: hidden;
      transition: all 0.3s ease; position: relative;
    }
    .catalog-card:hover {
      transform: translateY(-5px); box-shadow: var(--shadow-lg);
      border-color: var(--border-light);
    }
    .catalog-badges {
      position: absolute; top: 14px; left: 14px; z-index: 10;
      display: flex; flex-direction: column; gap: 6px;
    }
    .badge-sale {
      background: var(--danger); color: white;
      padding: 4px 10px; border-radius: var(--radius-sm);
      font-size: 11px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.5px;
    }
    .badge-out {
      background: var(--text-light); color: white;
      padding: 4px 10px; border-radius: var(--radius-sm);
      font-size: 11px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.5px;
    }
    .catalog-image {
      width: 100%; aspect-ratio: 16 / 9; max-height: 160px;
      display: flex; align-items: center; justify-content: center;
      background-size: contain; background-repeat: no-repeat; background-position: center;
    }
    .catalog-image.no-image { background-color: transparent; }
    .catalog-image-placeholder { color: var(--text-light); }
    .catalog-body { padding: 1rem; }
    .catalog-price-block {
      display: flex; align-items: center; gap: 8px;
      margin-bottom: 0.5rem;
    }
    .catalog-price { font-size: 1.15rem; font-weight: 800; color: var(--text); letter-spacing: -0.4px; }
    .catalog-old-price { font-size: 0.92rem; color: var(--text-light); text-decoration: line-through; }
    .catalog-title { font-size: 1rem; font-weight: 700; color: var(--text); margin: 0 0 0.35rem; line-height: 1.25; }
    .catalog-rating {
      display: flex; align-items: center; gap: 0.5rem;
      margin-bottom: 0.5rem;
    }
    .stars { color: #fbbf24; font-size: 0.95rem; letter-spacing: 1px; }
    .rating-count { font-size: 0.8rem; color: var(--text-muted); font-weight: 500; }
    .catalog-desc {
      color: var(--text-muted); font-size: 0.9rem; line-height: 1.6;
      margin-bottom: 1rem;
      display: -webkit-box; -webkit-line-clamp: 2;
      -webkit-box-orient: vertical; overflow: hidden;
    }
    .catalog-stock {
      display: inline-flex; align-items: center; gap: 5px;
      background: var(--success-bg); color: var(--success);
      font-size: 12px; font-weight: 600;
      padding: 4px 10px; border-radius: var(--radius-sm); margin-bottom: 1rem;
    }
    .catalog-stock.low { background: var(--danger-bg); color: var(--danger); }
    .btn-buy {
      width: 100%; padding: 0.85rem;
      background: var(--navy); color: white;
      border: 2px solid var(--navy); border-radius: 50px;
      font-size: 0.95rem; font-weight: 700;
      cursor: pointer; transition: all 0.2s ease;
      display: flex; align-items: center; justify-content: center; gap: 8px;
      margin-bottom: 0.75rem;
    }
    .btn-buy:hover:not(:disabled) { background: var(--navy-light); border-color: var(--navy-light); }
    .btn-buy:disabled {
      background: var(--border-light); border-color: var(--border);
      color: var(--text-light); cursor: not-allowed;
    }

    /* Reviews in catalog */
    .reviews-toggle {
      display: flex; align-items: center; gap: 6px;
      width: 100%; padding: 0.55rem 0.85rem;
      background: var(--border-light); border: 1px solid var(--border);
      border-radius: var(--radius-sm); font-size: 12.5px;
      font-weight: 500; color: var(--text-muted);
      cursor: pointer; transition: all 0.2s; text-align: left;
    }
    .reviews-toggle:hover { background: var(--bg); color: var(--text); border-color: var(--text-light); }
    .reviews-list {
      margin-top: 10px; border-top: 1px solid var(--border-light);
      padding-top: 10px; display: flex; flex-direction: column;
      gap: 10px; max-height: 260px; overflow-y: auto;
    }
    .reviews-empty {
      font-size: 12.5px; color: var(--text-light);
      text-align: center; padding: 0.75rem 0;
    }
    .review-entry {
      padding: 10px 12px; background: var(--bg);
      border-radius: var(--radius); border: 1px solid var(--border-light);
    }
    .review-top {
      display: flex; align-items: center; gap: 8px; margin-bottom: 6px;
    }
    .review-avatar {
      width: 28px; height: 28px; border-radius: 50%;
      background: var(--navy); color: white;
      font-size: 10px; font-weight: 700;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .review-info { display: flex; flex-direction: column; gap: 1px; flex: 1; }
    .review-author { font-size: 12.5px; font-weight: 600; color: var(--text); }
    .review-stars { font-size: 11px; color: #fbbf24; letter-spacing: 1px; }
    .review-date { font-size: 11px; color: var(--text-light); white-space: nowrap; }
    .review-text { font-size: 12.5px; color: var(--text-muted); line-height: 1.5; margin: 0; }

    /* BUTTONS */
    .btn-primary {
      display: inline-flex; align-items: center; gap: 7px;
      background: var(--navy); color: white; border: none;
      padding: 0.6rem 1.2rem; border-radius: var(--radius);
      font-size: 13.5px; font-weight: 600;
      cursor: pointer; transition: all 0.2s; white-space: nowrap;
    }
    .btn-primary:hover:not(:disabled) { background: var(--navy-light); box-shadow: var(--shadow-md); }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-ghost {
      display: inline-flex; align-items: center; gap: 7px;
      background: none; color: var(--text-muted);
      border: 1.5px solid var(--border);
      padding: 0.6rem 1.1rem; border-radius: var(--radius);
      font-size: 13.5px; font-weight: 500;
      cursor: pointer; transition: all 0.2s;
    }
    .btn-ghost:hover { background: var(--bg); border-color: var(--text-light); color: var(--text); }

    /* MODALS */
    .modal-overlay {
      position: fixed; inset: 0;
      background: rgba(15, 23, 42, 0.45);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000; backdrop-filter: blur(4px); padding: 1rem;
    }
    .modal-panel {
      background: var(--bg-card); border-radius: var(--radius-xl);
      max-width: 500px; width: 100%;
      max-height: 90vh; overflow-y: auto;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      border: 1px solid var(--border);
    }
    .modal-panel.buy-panel { max-width: 440px; }
    .modal-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1.1rem 1.5rem;
      border-bottom: 1px solid var(--border-light);
    }
    .modal-title {
      display: flex; align-items: center; gap: 10px;
      font-size: 16px; font-weight: 700; color: var(--text);
    }
    .modal-icon {
      width: 36px; height: 36px; border-radius: var(--radius);
      background: var(--accent-bg); color: var(--accent);
      display: flex; align-items: center; justify-content: center;
    }
    .modal-close {
      background: var(--border-light); border: none;
      width: 32px; height: 32px; border-radius: var(--radius-sm);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; color: var(--text-light); transition: all 0.2s;
    }
    .modal-close:hover { background: var(--border); color: var(--text); }
    .modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem; }
    .modal-footer {
      display: flex; justify-content: flex-end; gap: 10px;
      padding: 1rem 1.5rem 1.5rem;
      border-top: 1px solid var(--border-light);
    }
    .modal-alert {
      margin: 0 1.5rem 1.5rem;
      background: var(--warning-bg); color: var(--warning);
      border-radius: var(--radius); padding: 0.7rem 1rem;
      font-size: 13px; font-weight: 500;
      border: 1px solid #fde68a;
    }
    .modal-alert.success {
      background: var(--success-bg); color: var(--success);
      border-color: #a7f3d0;
    }

    /* Buy Modal */
    .buy-preview {
      display: flex; gap: 14px; align-items: center;
      padding: 1rem; background: var(--bg);
      border-radius: var(--radius-lg); margin-bottom: 1rem;
    }
    .buy-image {
      width: 56px; height: 56px; border-radius: var(--radius);
      background-size: cover; background-position: center;
      background-color: var(--border); flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      color: var(--text-light);
    }
    .buy-info { display: flex; flex-direction: column; gap: 3px; }
    .buy-name { font-size: 15px; font-weight: 700; color: var(--text); }
    .buy-code { font-size: 12px; color: var(--text-light); font-family: monospace; }
    .buy-stock { font-size: 12px; color: var(--success); font-weight: 600; margin-top: 2px; }
    .buy-total {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0.85rem 1rem; background: var(--success-bg);
      border-radius: var(--radius-lg); border: 1px solid #a7f3d0;
    }
    .buy-total-label { font-size: 14px; color: var(--text-muted); font-weight: 500; }
    .buy-total-value { font-size: 22px; font-weight: 800; color: var(--text); letter-spacing: -0.5px; }
    .buy-success {
      display: flex; flex-direction: column; align-items: center;
      gap: 1rem; padding: 2.5rem 1.5rem; text-align: center;
    }
    .success-icon {
      width: 64px; height: 64px; border-radius: 50%;
      background: var(--success-bg); color: var(--success);
      display: flex; align-items: center; justify-content: center;
    }
    .buy-success h3 { font-size: 20px; font-weight: 700; color: var(--text); margin: 0; }
    .buy-success p { font-size: 14px; color: var(--text-muted); margin: 0; }

    /* FORMS */
    .form-group { display: flex; flex-direction: column; gap: 7px; }
    .form-group label {
      font-size: 13px; font-weight: 600; color: var(--text);
    }
    .required { color: var(--danger); }
    .form-group input,
    .form-group textarea,
    .form-select {
      width: 100%; padding: 0.65rem 0.9rem;
      border: 1.5px solid var(--border); border-radius: var(--radius);
      font-size: 14px; font-family: inherit; color: var(--text);
      background: var(--bg); outline: none;
      transition: all 0.2s; box-sizing: border-box; resize: vertical;
    }
    .form-group input:focus,
    .form-group textarea:focus,
    .form-select:focus {
      border-color: var(--accent); background: var(--bg-card);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
    }
    .form-group input::placeholder,
    .form-group textarea::placeholder { color: var(--text-light); }
    .form-hint {
      display: flex; align-items: center; gap: 6px;
      font-size: 12.5px; font-weight: 500;
      padding: 6px 10px; border-radius: var(--radius-sm);
    }
    .form-hint.warn { background: var(--warning-bg); color: var(--warning); }
    .link-btn {
      background: none; border: none; color: var(--accent);
      font-size: inherit; font-weight: 600;
      cursor: pointer; padding: 0; text-decoration: underline;
    }
    .file-upload {
      display: flex; align-items: center; gap: 12px;
      border: 1.5px dashed var(--border); border-radius: var(--radius);
      padding: 1rem 1.25rem; color: var(--text-light);
      font-size: 13px; cursor: pointer; transition: all 0.2s;
    }
    .file-upload:hover {
      border-color: var(--accent); color: var(--accent); background: var(--accent-bg);
    }
    .file-name { color: var(--success); font-weight: 600; }

    /* Star Rating */
    .star-rating { display: flex; align-items: center; gap: 4px; }
    .star-btn {
      background: none; border: none; font-size: 32px;
      color: var(--border); cursor: pointer; padding: 0;
      line-height: 1; transition: color 0.15s, transform 0.15s;
    }
    .star-btn.active { color: #fbbf24; }
    .star-btn:hover { transform: scale(1.15); color: #fbbf24; }
    .star-label { font-size: 13px; font-weight: 600; color: var(--text); margin-left: 8px; }
    .star-label.muted { color: var(--text-light); font-weight: 400; }

    /* RECLAMATIONS IMPROVEMENTS */
    .page-reclamations .data-table { border: none; background: transparent; }
    .page-reclamations .table-header { 
      background: white; border-bottom: 2px solid var(--border-light); 
      border-radius: 12px 12px 0 0; 
    }
    .table-row-group { margin-bottom: 8px; background: white; border: 1px solid var(--border-light); border-radius: 12px; overflow: hidden; }
    .page-reclamations .table-row { border-bottom: none; border-radius: 12px; }
    .page-reclamations .table-row.active { background: var(--accent-bg); border-radius: 12px 12px 0 0; }
    
    .reclamation-expanded-content {
      padding: 1.25rem; background: #fafafa; border-top: 1px solid var(--border-light);
    }
    .reclamation-detail-grid { display: flex; flex-direction: column; gap: 1rem; }
    .reclamation-msg-bubble {
      max-width: 85%; padding: 1rem; border-radius: 14px; position: relative;
    }
    .reclamation-msg-bubble.client {
      background: white; border: 1px solid var(--border); align-self: flex-start;
      border-bottom-left-radius: 2px;
    }
    .reclamation-msg-bubble.support {
      background: var(--accent-bg); border: 1px solid #dbeafe; align-self: flex-end;
      border-bottom-right-radius: 2px;
    }
    .reclamation-msg-bubble.empty { background: #f1f5f9; border-style: dashed; color: var(--text-light); align-self: center; text-align: center; max-width: 100%; width: 100%; }
    
    .bubble-header { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-light); margin-bottom: 6px; }
    .bubble-body { font-size: 14px; line-height: 1.6; color: var(--text); }

    /* RESPONSIVE */
    @media (max-width: 1024px) {
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
      .detail-layout { grid-template-columns: 1fr; }
      .action-cards { grid-template-columns: 1fr; }
      /* collapse sidebar to icons */
      .sidebar { width: 72px; min-width: 72px; }
      .sidebar .sidebar-header { left: 8px; right: 8px; }
      .sidebar .sidebar-brand-text { display: none; }
      .nav-section { display: none; }
      .nav-item { justify-content: center; padding: 0.6rem; }
      .nav-item span { display: none; }
      .nav-badge { margin-left: 0; }
      .top-bar { left: 72px; }
      .main { margin-left: 72px; padding: calc(64px + 1rem) 1.25rem 1.25rem; }
      .sidebar-footer { padding: 0.7rem 0.45rem calc(0.85rem + env(safe-area-inset-bottom)); }
      .user-card { justify-content: center; }
      .user-details { display: none; }
      .logout-btn { justify-content: center; }
    }
    @media (max-width: 768px) {
      /* compact mobile: keep sidebar but minimal to avoid hiding content */
      .sidebar { width: 64px; min-width: 64px; }
      .sidebar .sidebar-header { left: 6px; right: 6px; }
      .sidebar .sidebar-brand-text { display: none; }
      .nav-section { display: none; }
      .nav-item { justify-content: center; padding: 0.5rem; }
      .nav-item span { display: none; }
      .sidebar { padding-top: 92px; }
      .top-bar { left: 64px; }
      .main { margin-left: 64px; padding: calc(64px + 1rem) 0.9rem 1rem; }
      .kpi-grid { grid-template-columns: 1fr 1fr; }
      .table-header { display: none; }
      .table-row { grid-template-columns: 1fr; gap: 6px; padding: 1rem; }
      .td-arrow { display: none; }
      .catalog-grid { grid-template-columns: 1fr; }
      .products-grid { grid-template-columns: 1fr; }
      .sidebar-footer { padding: 0.7rem 0.35rem calc(0.8rem + env(safe-area-inset-bottom)); }
    }
  `]
})

export class DashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  view: ActiveView = 'home';
  activeModal: ActiveModal = null;

  get headerConfig() {
    const configs: Record<string, { icon: string; kicker: string; breadcrumb: string }> = {
      'home': { icon: 'grid', kicker: 'Client Portal', breadcrumb: 'Dashboard' },
      'mes-produits': { icon: 'package', kicker: 'Inventaire', breadcrumb: 'Mes produits' },
      'mes-retours': { icon: 'refresh-cw', kicker: 'SAV', breadcrumb: 'Mes retours' },
      'detail-retour': { icon: 'file-text', kicker: 'Suivi', breadcrumb: 'Mes retours <span>›</span> Détails' },
      'catalog': { icon: 'shopping-cart', kicker: 'Boutique', breadcrumb: 'Catalogue' },
      'mes-reclamations': { icon: 'message-square', kicker: 'Assistance', breadcrumb: 'Réclamations' }
    };
    return configs[this.view] || configs['home'];
  }

  // User's products
  userProducts: UserProduct[] = [];
  purchases: Purchase[] = [];

  // Returns
  retours: RetourProduit[] = [];
  retourFilter: string = 'TOUS';
  retourSearch: string = '';
  retourSortDir: 'desc' | 'asc' = 'desc';
  selectedRetour: RetourProduit | null = null;

  // Products filter/sort
  productSearch: string = '';
  productSortDir: 'desc' | 'asc' = 'desc';

  // Catalog
  catalogProducts: ProductDTO[] = [];
  loadingCatalog = false;
  productReviews: Map<number, ProductReview[]> = new Map();

  // Return modal state
  returnProductId: number | string = '';
  returnDescription = '';
  returnFile: File | null = null;
  returnLoading = false;
  returnMsg = '';

  // Buy confirmation modal
  buyModalVisible = false;
  buyModalProduct: any = null;
  buyLoading = false;
  buyMsg = '';
  buySuccess = false;

  // Review modal
  reviewModalVisible = false;
  reviewProduct: any = null;
  reviewRating = 0;
  reviewComment = '';
  reviewLoading = false;
  reviewMsg = '';

  // Track which product cards have reviews expanded in catalog
  expandedReviews: Set<number> = new Set();

  // Reclamation
  reclamationSujet = '';
  reclamationDescription = '';
  reclamationLoading = false;
  reclamationMsg = '';

  // Client's reclamations
  reclamations: ReclamationDTO[] = [];
  filteredReclamations: ReclamationDTO[] = [];
  reclamationSearch = '';
  reclamationFilter: 'TOUS' | 'OUVERTE' | 'EN_COURS' | 'RESOLUE' | 'FERMEE' = 'TOUS';

  private destroy$ = new Subject<void>();
  // Notifications (top-bar)
  notifUnreadCount = 0;
  showNotif = false;
  notifications: NotificationDTO[] = [];

  constructor(
    private authService: AuthService,
    private productService: ProductApiService,
    private http: HttpClient,
    private userService: UserService,
    private uploadService: UploadService,
    private returnsService: ReturnsService,
    private saleOrderService: SaleOrderService,
    private purchaseService: PurchaseService,
    private reviewService: ReviewService,
    private cdr: ChangeDetectorRef,
    private reclamationService: ReclamationService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    // Subscribe to user updates — when /me returns the real DB user, reload purchases
    this.authService.currentUser$.subscribe(user => {
      if (user && user.id !== this.currentUser?.id) {
        this.currentUser = user;
        this.loadUserPurchases();
        this.loadRetours();
        this.loadReclamations();
        this.cdr.markForCheck();
        this.initNotifications();
      }
    });
    // Sync user ID from DB (fixes stale JWT ID)
    this.authService.fetchAndSetCurrentUser();
    // Load with current user immediately (may use stale ID, will be corrected above)
    this.loadUserPurchases();
    this.loadRetours();
    this.loadReclamations();
    if (this.currentUser) this.initNotifications();
  }

  initNotifications(): void {
    if (!this.currentUser) return;
    this.notificationService.unreadCount$
      .pipe(takeUntil(this.destroy$))
      .subscribe(count => (this.notifUnreadCount = count));
    this.notificationService.loadUnreadCount(this.currentUser.id);
    this.loadNotifications();
  }

  toggleNotif(): void {
    this.showNotif = !this.showNotif;
    if (this.showNotif) this.loadNotifications();
  }

  loadNotifications(): void {
    if (!this.currentUser) return;
    this.notificationService.getUserNotifications(this.currentUser.id).subscribe({
      next: (notifs) => {
        this.notifications = notifs.sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  markRead(n: NotificationDTO): void {
    if (n.lu) return;
    this.notificationService.markAsRead(n.id).subscribe({
      next: () => {
        n.lu = true;
        this.notifUnreadCount = Math.max(0, this.notifUnreadCount - 1);
        if (this.currentUser) this.notificationService.loadUnreadCount(this.currentUser.id);
      },
      error: () => {}
    });
  }

  @HostListener('document:click', ['$event'])
  onDocClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.client-notif-dropdown') && !target.closest('.notif-btn')) {
      this.showNotif = false;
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

  // Computed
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

  get activeUserProducts(): UserProduct[] {
    const approvedReturnCounts = new Map<number, number>();
    for (const retour of this.retours) {
      if (retour.etat !== 'VALIDE') continue;
      approvedReturnCounts.set(retour.userProductId, (approvedReturnCounts.get(retour.userProductId) || 0) + 1);
    }

    let products = [...this.userProducts]
      .sort((a, b) => new Date(a.dateAcquired).getTime() - new Date(b.dateAcquired).getTime())
      .filter(product => {
        const remainingReturns = approvedReturnCounts.get(product.productId) || 0;
        if (remainingReturns <= 0) return true;
        approvedReturnCounts.set(product.productId, remainingReturns - 1);
        return false;
      });

    if (this.productSearch.trim()) {
      const q = this.productSearch.toLowerCase();
      products = products.filter(p =>
        p.productName.toLowerCase().includes(q) ||
        p.productCode.toLowerCase().includes(q)
      );
    }
    return products.sort((a, b) => {
      const diff = new Date(a.dateAcquired).getTime() - new Date(b.dateAcquired).getTime();
      return this.productSortDir === 'desc' ? -diff : diff;
    });
  }

  get filteredRetours(): RetourProduit[] {
    let list = this.retourFilter === 'TOUS'
      ? this.retours
      : this.retours.filter(r => r.etat === this.retourFilter as any);
    if (this.retourSearch.trim()) {
      const q = this.retourSearch.toLowerCase();
      list = list.filter(r =>
        r.productName.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    }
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

  // For reclamation status badge mapping
  reclamationEtatClass(status: string): string {
    const map: Record<string, string> = {
      OUVERTE: 'badge-pending',
      EN_COURS: 'badge-in-progress',
      RESOLUE: 'badge-ok',
      FERMEE: 'badge-rejected'
    };
    return map[status] ?? 'badge-pending';
  }

  selectedClientReclamation: ReclamationDTO | null = null;

  etatLabel(etat: string): string {
    const map: Record<string, string> = {
      EN_ATTENTE: 'En attente',
      EN_COURS: 'En cours',
      VALIDE: 'Validé',
      REJETE: 'Rejeté'
    };
    return map[etat] ?? etat;
  }

  // Data loading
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
          userProductId: r.productId,
          productName: r.productNom || r.productName || `Produit #${r.productId}`,
          description: r.raison || '',
          photoUrl: r.imageRetourUrl,
          date: r.dateCreation || '',
          etat: this.mapStatus(r.etatTraitement),
          decision: undefined,
          history: [],
          qualityMessages: []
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

  // Catalog methods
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
      this.buyMsg = '\u274c Vous devez être connecté pour acheter.';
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
      next: (purchase) => {
        this.buyLoading = false;
        this.buySuccess = true;
        // Immediately add the product to the list without waiting for reload
        const newProduct = {
          id: purchase.id,
          productId: purchase.productId,
          productName: purchase.productName,
          productCode: purchase.productCode,
          serial: purchase.serialNumber,
          dateAcquired: typeof purchase.purchaseDate === 'string'
            ? purchase.purchaseDate
            : new Date().toISOString(),
          prix: Number(purchase.pricePaid) || (this.buyModalProduct.prix || 0),
          imageUrl: this.buyModalProduct.imageUrl
        };
        this.userProducts = [...this.userProducts, newProduct];
        this.purchases = [...this.purchases, purchase as any];
        this.cdr.markForCheck();
        // Reload in background to sync with server
        this.loadUserPurchases();
        this.loadCatalog();
      },
      error: (err) => {
        this.buyLoading = false;
        const msg = err?.error?.message || err?.message || "Erreur lors de l'achat.";
        this.buyMsg = '\u274c ' + msg;
        this.cdr.markForCheck();
      }
    });
  }

  buyFromCatalog(product: any): void {
    this.openBuyModal(product);
  }

  // Review modal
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
        this.reviewMsg = '\u2705 Votre avis a été publié avec succès.';
        this.cdr.markForCheck();
        setTimeout(() => { this.closeReviewModal(); }, 1500);
      },
      error: (err) => {
        this.reviewLoading = false;
        this.reviewMsg = '\u274c ' + (err?.error?.message || 'Erreur lors de la publication.');
        this.cdr.markForCheck();
      }
    });
  }

  getStars(productId: number): string {
    const reviews = this.productReviews.get(productId) || [];
    if (reviews.length === 0) return '\u2606\u2606\u2606\u2606\u2606';
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const full = Math.floor(avg);
    const half = avg - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '\u2605'.repeat(full) + (half ? '\u00bd' : '') + '\u2606'.repeat(empty);
  }

  getAvgRating(productId: number): number {
    const reviews = this.productReviews.get(productId) || [];
    if (reviews.length === 0) return 0;
    return Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10;
  }

  getReviewCount(productId: number): number {
    return (this.productReviews.get(productId) || []).length;
  }

  getProductReviews(productId: number): any[] {
    return this.productReviews.get(productId) || [];
  }

  starsFromRating(rating: number): string {
    return '\u2605'.repeat(rating) + '\u2606'.repeat(5 - rating);
  }

  getInitialsFromName(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  getRetourImage(r: RetourProduit): string | undefined {
    if (!r) return undefined;
    // Prefer the photo attached to the return
    if (r.photoUrl) return r.photoUrl;
    // Try to find product image from user's purchases
    const up = this.userProducts.find(u => u.productId === r.userProductId);
    if (up && up.imageUrl) return up.imageUrl;
    // Try catalog products cached
    const p = this.catalogProducts.find(c => c.id === r.userProductId);
    if (p && p.imageUrl) return p.imageUrl;
    return undefined;
  }

  toggleReviews(productId: number): void {
    if (this.expandedReviews.has(productId)) {
      this.expandedReviews.delete(productId);
    } else {
      this.expandedReviews.add(productId);
    }
    this.cdr.markForCheck();
  }

  isReviewsExpanded(productId: number): boolean {
    return this.expandedReviews.has(productId);
  }

  // Modal control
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
      this.reclamationMsg = '\u274c Veuillez remplir le sujet et la description.';
      return;
    }
    if (!this.currentUser) return;
    this.reclamationLoading = true;
    this.reclamationMsg = '';
    this.reclamationService.create(this.currentUser.id, this.reclamationSujet.trim(), this.reclamationDescription.trim()).subscribe({
      next: () => {
        this.reclamationMsg = '\u2705 Réclamation soumise avec succès. Le service qualité vous répondra bientôt.';
        this.reclamationLoading = false;
        this.cdr.markForCheck();
        this.loadReclamations();
        setTimeout(() => { this.closeModal(); }, 2000);
      },
      error: (err) => {
        console.error('Reclamation error:', err);
        this.reclamationMsg = '\u274c Erreur lors de la soumission. Veuillez réessayer.';
        this.reclamationLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  loadReclamations(): void {
    if (!this.currentUser) return;
    this.reclamationService.getClientReclamations(this.currentUser.id).subscribe({
      next: (recs) => {
        this.reclamations = recs || [];
        this.updateReclamationsComputed();
        this.cdr.markForCheck();
      },
      error: () => {
        this.reclamations = [];
        this.cdr.markForCheck();
      }
    });
  }

  updateReclamationsComputed(): void {
    const q = this.reclamationSearch.trim().toLowerCase();
    let list = q
      ? this.reclamations.filter(r => (r.sujet || '').toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q))
      : [...this.reclamations];
    if (this.reclamationFilter !== 'TOUS') {
      list = list.filter(r => r.statut === this.reclamationFilter);
    }
    this.filteredReclamations = list.sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());
  }

  // Detail navigation
  openDetail(r: RetourProduit): void {
    this.selectedRetour = r;
    this.view = 'detail-retour';
    this.loadReturnMessages(r.id);
  }

  loadReturnMessages(retourId: number): void {
    this.http.get<QualityMessage[]>(`/api/nonconformities/retour/${retourId}`).subscribe({
      next: (messages) => {
        if (this.selectedRetour && this.selectedRetour.id === retourId) {
          this.selectedRetour = {
            ...this.selectedRetour,
            qualityMessages: (messages || []).sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime())
          };
          this.cdr.markForCheck();
        }
      },
      error: (err) => {
        console.error('Error loading quality messages:', err);
        if (this.selectedRetour && this.selectedRetour.id === retourId) {
          this.selectedRetour = { ...this.selectedRetour, qualityMessages: [] };
          this.cdr.markForCheck();
        }
      }
    });
  }

  openReturnFromProduct(p: UserProduct): void {
    if (!this.currentUser) return;
    const hasPurchased = this.purchases.some(purchase => purchase.productId === p.productId);
    if (!hasPurchased) {
      alert('Vous ne pouvez créer un retour que pour les produits que vous avez achetés.');
      return;
    }
    this.openModal('créer-retour');
    this.returnProductId = p.id;
  }

  // Create return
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
          this.returnMsg = '\u2705 Retour soumis avec succès.';
          this.returnLoading = false;
          this.cdr.detectChanges();
          this.loadRetours();
          setTimeout(() => { this.closeModal(); this.view = 'mes-retours'; }, 1400);
        },
        error: (err) => {
          console.error('Error creating return:', err);
          this.returnMsg = '\u274c Erreur lors de la soumission. Veuillez réessayer.';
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
          this.returnMsg = '\u274c Erreur lors de l\'upload de la photo.';
          this.returnLoading = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      doCreate();
    }
  }
}