import { Component, ElementRef, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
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

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, HttpClientModule],
  template: `
    <div class="shell">
      <!-- Sidebar -->
      <nav class="sidebar">
        <div class="brand">
          <div class="brand-dot"></div>
          <span class="brand-name">Gestio<span class="brand-accent">Pro</span></span>
        </div>

        <ul class="nav-links">
          <li class="nav-item active">
            <span class="nav-icon">⬡</span>
            <span>Tableau de bord</span>
          </li>
          <li class="nav-item" routerLink="/returns">
            <span class="nav-icon">↩</span>
            <span>Retours</span>
          </li>
          <li class="nav-item" routerLink="/products">
            <span class="nav-icon">◈</span>
            <span>Catalogue</span>
          </li>
          <li class="nav-item" routerLink="/notifications">
            <span class="nav-icon">◉</span>
            <span>Notifications</span>
            <span class="badge">3</span>
          </li>
          <li class="nav-item" routerLink="/profile">
            <span class="nav-icon">◎</span>
            <span>Profil</span>
          </li>
        </ul>

        <div class="sidebar-footer" *ngIf="currentUser">
          <div class="avatar-sm">{{ currentUser.nom?.charAt(0) | uppercase }}</div>
          <div class="user-meta">
            <p class="user-name">{{ currentUser.nom }}</p>
            <p class="user-role">Gestionnaire</p>
          </div>
        </div>
      </nav>

      <!-- Main content -->
      <main class="main">
        <!-- Topbar -->
        <header class="topbar">
          <div class="page-title">
            <h1>Tableau de bord</h1>
            <span class="breadcrumb">Accueil / Vue d'ensemble</span>
          </div>
          <div class="topbar-actions">
            <span class="date-chip">{{ today | date:'EEEE d MMMM yyyy' }}</span>
            <button class="icon-btn" title="Notifications">
              <span class="notif-ring"></span>◉
            </button>
          </div>
        </header>

        <!-- KPI Strip -->
        <section class="kpi-strip">
          <div class="kpi-card kpi-blue">
            <div class="kpi-top">
              <span class="kpi-label">Retours actifs</span>
              <span class="kpi-icon">↩</span>
            </div>
            <p class="kpi-value">{{ stats.returns }}</p>
            <p class="kpi-delta positive">▲ +2 cette semaine</p>
          </div>
          <div class="kpi-card kpi-emerald">
            <div class="kpi-top">
              <span class="kpi-label">Commandes</span>
              <span class="kpi-icon">◈</span>
            </div>
            <p class="kpi-value">{{ stats.orders }}</p>
            <p class="kpi-delta positive">▲ +1 aujourd'hui</p>
          </div>
          <div class="kpi-card kpi-amber">
            <div class="kpi-top">
              <span class="kpi-label">En attente</span>
              <span class="kpi-icon">⧗</span>
            </div>
            <p class="kpi-value">4</p>
            <p class="kpi-delta neutral">→ Traitement en cours</p>
          </div>
          <div class="kpi-card kpi-rose">
            <div class="kpi-top">
              <span class="kpi-label">Taux résolution</span>
              <span class="kpi-icon">◯</span>
            </div>
            <p class="kpi-value">87%</p>
            <p class="kpi-delta positive">▲ +5% vs mois dernier</p>
          </div>
        </section>

        <!-- Content Grid -->
        <section class="content-grid">
          <!-- Quick actions -->
          <div class="panel panel-actions">
            <div class="panel-header">
              <h2>Actions rapides</h2>
              <span class="panel-badge">4 disponibles</span>
            </div>
            <div class="action-list">
              <button class="action-row" (click)="openReturnModal()">
                <span class="action-dot dot-blue"></span>
                <div class="action-text">
                  <p class="action-title">Nouveau retour</p>
                  <p class="action-sub">Scanner produit & soumettre</p>
                </div>
                <span class="action-arrow">→</span>
              </button>
              <button class="action-row" routerLink="/returns">
                <span class="action-dot dot-emerald"></span>
                <div class="action-text">
                  <p class="action-title">Voir mes retours</p>
                  <p class="action-sub">Historique complet</p>
                </div>
                <span class="action-arrow">→</span>
              </button>
              <button class="action-row" routerLink="/products">
                <span class="action-dot dot-amber"></span>
                <div class="action-text">
                  <p class="action-title">Catalogue produits</p>
                  <p class="action-sub">Parcourir & commander</p>
                </div>
                <span class="action-arrow">→</span>
              </button>
              <button class="action-row" routerLink="/profile">
                <span class="action-dot dot-rose"></span>
                <div class="action-text">
                  <p class="action-title">Mon profil</p>
                  <p class="action-sub">Informations & sécurité</p>
                </div>
                <span class="action-arrow">→</span>
              </button>
            </div>
          </div>

          <!-- Activity feed -->
          <div class="panel panel-activity">
            <div class="panel-header">
              <h2>Activité récente</h2>
              <button class="link-btn">Tout voir</button>
            </div>
            <ul class="activity-feed">
              <li class="feed-item">
                <span class="feed-dot dot-blue"></span>
                <div class="feed-body">
                  <p class="feed-title">Retour #RET-2041 créé</p>
                  <p class="feed-time">Il y a 20 min</p>
                </div>
                <span class="feed-tag tag-blue">Nouveau</span>
              </li>
              <li class="feed-item">
                <span class="feed-dot dot-emerald"></span>
                <div class="feed-body">
                  <p class="feed-title">Commande ORD-1852 validée</p>
                  <p class="feed-time">Il y a 1h</p>
                </div>
                <span class="feed-tag tag-emerald">Validé</span>
              </li>
              <li class="feed-item">
                <span class="feed-dot dot-amber"></span>
                <div class="feed-body">
                  <p class="feed-title">Retour #RET-2040 en traitement</p>
                  <p class="feed-time">Il y a 3h</p>
                </div>
                <span class="feed-tag tag-amber">En cours</span>
              </li>
              <li class="feed-item">
                <span class="feed-dot dot-rose"></span>
                <div class="feed-body">
                  <p class="feed-title">Produit PR-1005 introuvable</p>
                  <p class="feed-time">Hier 14:22</p>
                </div>
                <span class="feed-tag tag-rose">Erreur</span>
              </li>
              <li class="feed-item">
                <span class="feed-dot dot-emerald"></span>
                <div class="feed-body">
                  <p class="feed-title">Retour #RET-2038 résolu</p>
                  <p class="feed-time">Hier 09:10</p>
                </div>
                <span class="feed-tag tag-emerald">Résolu</span>
              </li>
            </ul>
          </div>

          <!-- Bar chart -->
          <div class="panel panel-chart">
            <div class="panel-header">
              <h2>Retours / 7 jours</h2>
              <span class="panel-badge">Semaine courante</span>
            </div>
            <div class="bar-chart">
              <div class="bar-col" *ngFor="let d of chartData">
                <div class="bar-wrap">
                  <div class="bar-fill" [style.height.%]="d.pct" [class.bar-peak]="d.peak"></div>
                </div>
                <span class="bar-label">{{ d.day }}</span>
              </div>
            </div>
          </div>

          <!-- Donut chart -->
          <div class="panel panel-donut">
            <div class="panel-header">
              <h2>Statut retours</h2>
            </div>
            <div class="donut-wrap">
              <svg viewBox="0 0 120 120" class="donut-svg">
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--track)" stroke-width="14"/>
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--blue)" stroke-width="14"
                  stroke-dasharray="141 173" stroke-dashoffset="-43" stroke-linecap="round"/>
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--emerald)" stroke-width="14"
                  stroke-dasharray="60 254" stroke-dashoffset="-184" stroke-linecap="round"/>
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--amber)" stroke-width="14"
                  stroke-dasharray="36 278" stroke-dashoffset="-244" stroke-linecap="round"/>
                <text x="60" y="55" text-anchor="middle" class="donut-center-val">{{ stats.returns }}</text>
                <text x="60" y="70" text-anchor="middle" class="donut-center-lbl">Total</text>
              </svg>
              <ul class="legend">
                <li><span class="leg-dot dot-blue"></span>Résolu <strong>9</strong></li>
                <li><span class="leg-dot dot-emerald"></span>En cours <strong>2</strong></li>
                <li><span class="leg-dot dot-amber"></span>En attente <strong>1</strong></li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>

    <!-- Modal: Créer un retour -->
    <div *ngIf="showReturnModal" class="overlay" (click)="closeReturnModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div class="modal-title-row">
            <span class="modal-icon">↩</span>
            <h3>Créer un retour</h3>
          </div>
          <button class="close-btn" (click)="closeReturnModal()">✕</button>
        </div>
        <div class="modal-body">
          <div class="field">
            <label>Code produit</label>
            <div class="input-row">
              <input class="field-input" [(ngModel)]="productCode" placeholder="Ex: PR-1001" (blur)="lookupProduct()" />
              <button class="pill-btn" (click)="lookupProduct()">Vérifier</button>
            </div>
            <div *ngIf="foundProduct" class="chip chip-success">✓ {{ foundProduct.nom }} ({{ foundProduct.code }})</div>
            <div *ngIf="productError && !foundProduct" class="chip chip-error">✕ {{ productError }}</div>
          </div>

          <div class="field toggle-field">
            <span class="toggle-label">Client différent ?</span>
            <label class="toggle">
              <input type="checkbox" [(ngModel)]="useAlternateClient" />
              <span class="track"><span class="thumb"></span></span>
            </label>
            <span class="toggle-status">{{ useAlternateClient ? 'Autre client' : 'Mon compte' }}</span>
          </div>

          <div *ngIf="!useAlternateClient && currentUser" class="chip chip-info">Connecté en tant que {{ currentUser.nom }} — ID {{ currentUser.id }}</div>

          <ng-container *ngIf="useAlternateClient">
            <div class="field"><label>Email client</label><input class="field-input" [(ngModel)]="clientEmail" placeholder="client@exemple.com" /></div>
            <div class="field"><label>Date de commande</label><input class="field-input" type="datetime-local" [(ngModel)]="orderDate" /></div>
          </ng-container>

          <div class="field"><label>ID Client (manuel)</label><input class="field-input" [(ngModel)]="clientId" placeholder="ID numérique" /></div>
          <div class="field"><label>Raison / Description</label><textarea class="field-input" [(ngModel)]="raison" rows="3" placeholder="Décrivez le motif du retour..."></textarea></div>

          <div class="field">
            <label>Photo (preuve)</label>
            <label class="file-zone">
              <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" style="display:none"/>
              <span class="file-icon">↑</span>
              <span>{{ selectedFile ? selectedFile.name : 'Glissez ou cliquez pour choisir' }}</span>
            </label>
          </div>
        </div>
        <div class="modal-foot">
          <button class="ghost-btn" (click)="closeReturnModal()">Annuler</button>
          <button class="primary-btn" (click)="submitReturn()" [disabled]="returnLoading">{{ returnLoading ? 'Envoi…' : 'Soumettre le retour' }}</button>
        </div>
        <p *ngIf="returnMessage" class="modal-msg">{{ returnMessage }}</p>
      </div>
    </div>

    <!-- Modal: Nouvelle commande -->
    <div *ngIf="showPurchaseModal" class="overlay" (click)="closePurchaseModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div class="modal-title-row"><span class="modal-icon">◈</span><h3>Nouvelle commande</h3></div>
          <button class="close-btn" (click)="closePurchaseModal()">✕</button>
        </div>
        <div class="modal-body">
          <div class="field"><label>Order ID</label><input class="field-input" [(ngModel)]="purchaseOrderId" placeholder="Auto-généré si vide" /></div>
          <div class="field"><label>Code produit</label><input class="field-input" [(ngModel)]="purchaseProductCode" placeholder="Ex: PR-1001" /></div>
          <div class="field"><label>Quantité</label><input class="field-input" type="number" [(ngModel)]="purchaseQuantity" min="1" /></div>
          <div class="field"><label>Date de commande</label><input class="field-input" type="datetime-local" [(ngModel)]="purchaseDate" /></div>
        </div>
        <div class="modal-foot">
          <button class="ghost-btn" (click)="closePurchaseModal()">Annuler</button>
          <button class="primary-btn" (click)="submitPurchase()" [disabled]="purchaseLoading">{{ purchaseLoading ? 'Envoi…' : 'Enregistrer la commande' }}</button>
        </div>
        <p *ngIf="purchaseMessage" class="modal-msg">{{ purchaseMessage }}</p>
      </div>
    </div>
  `,
  styles: [`
    *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
    :host {
      display: block;
      font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(145deg, #F4F7FC 0%, #EFF3F8 100%);
      min-height: 100vh;
    }

    /* Light theme variables */
    :host {
      --blue: #2563EB;
      --emerald: #10B981;
      --amber: #D97706;
      --rose: #EF4444;
      --surface: #FFFFFF;
      --surface2: #F9FAFB;
      --border: #E5E7EB;
      --text-1: #1F2937;
      --text-2: #6B7280;
      --track: #F3F4F6;
      --radius: 12px;
      --radius-lg: 20px;
    }

    .shell { display: flex; min-height: 100vh; }

    /* Sidebar */
    .sidebar {
      width: 260px;
      flex-shrink: 0;
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      padding: 2rem 1.25rem;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .brand { display: flex; align-items: center; gap: 10px; margin-bottom: 2rem; }
    .brand-dot {
      width: 10px; height: 10px;
      border-radius: 50%;
      background: var(--blue);
      box-shadow: 0 0 6px var(--blue);
    }
    .brand-name { font-size: 1.15rem; font-weight: 700; color: var(--text-1); letter-spacing: -0.3px; }
    .brand-accent { color: var(--blue); }

    .nav-links { list-style: none; flex: 1; display: flex; flex-direction: column; gap: 6px; }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0.7rem 0.9rem;
      border-radius: var(--radius);
      font-size: 0.875rem;
      color: var(--text-2);
      cursor: pointer;
      transition: all 0.18s;
      position: relative;
    }
    .nav-item:hover { background: var(--surface2); color: var(--text-1); }
    .nav-item.active { background: rgba(37,99,235,0.08); color: var(--blue); font-weight: 600; }
    .nav-icon { font-size: 1rem; width: 22px; text-align: center; }
    .badge {
      margin-left: auto;
      background: var(--rose);
      color: white;
      font-size: 0.65rem;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 99px;
    }

    .sidebar-footer {
      display: flex;
      align-items: center;
      gap: 10px;
      padding-top: 1.25rem;
      border-top: 1px solid var(--border);
    }
    .avatar-sm {
      width: 36px; height: 36px;
      border-radius: 50%;
      background: rgba(37,99,235,0.1);
      color: var(--blue);
      font-size: 0.85rem;
      font-weight: 700;
      display: flex; align-items: center; justify-content: center;
    }
    .user-meta { overflow: hidden; }
    .user-name { font-size: 0.8rem; font-weight: 600; color: var(--text-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-role { font-size: 0.72rem; color: var(--text-2); }

    /* Main */
    .main { flex: 1; min-width: 0; display: flex; flex-direction: column; }

    /* Topbar */
    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem 2rem;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .page-title h1 { font-size: 1.3rem; font-weight: 700; color: var(--text-1); letter-spacing: -0.3px; }
    .breadcrumb { font-size: 0.75rem; color: var(--text-2); }
    .topbar-actions { display: flex; align-items: center; gap: 1rem; }
    .date-chip {
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 99px;
      padding: 0.35rem 0.85rem;
      font-size: 0.78rem;
      color: var(--text-2);
      text-transform: capitalize;
    }
    .icon-btn {
      width: 36px; height: 36px;
      border-radius: 50%;
      border: 1px solid var(--border);
      background: var(--surface2);
      color: var(--text-2);
      font-size: 1rem;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      position: relative;
    }
    .icon-btn:hover { background: var(--surface); color: var(--text-1); }
    .notif-ring {
      position: absolute;
      top: 7px; right: 7px;
      width: 8px; height: 8px;
      border-radius: 50%;
      background: var(--rose);
      border: 2px solid var(--surface);
    }

    /* KPI strip */
    .kpi-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; padding: 1.5rem 2rem; }
    .kpi-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 1.25rem 1.25rem 1rem;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .kpi-card:hover { transform: translateY(-3px); box-shadow: 0 8px 20px rgba(0,0,0,0.05); }
    .kpi-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
    .kpi-label { font-size: 0.75rem; color: var(--text-2); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .kpi-icon { font-size: 1.1rem; opacity: 0.4; }
    .kpi-value { font-size: 2rem; font-weight: 700; line-height: 1; margin-bottom: 0.4rem; }
    .kpi-delta { font-size: 0.75rem; }
    .kpi-delta.positive { color: var(--emerald); }
    .kpi-delta.neutral { color: var(--text-2); }
    .kpi-blue .kpi-value { color: var(--blue); }
    .kpi-emerald .kpi-value { color: var(--emerald); }
    .kpi-amber .kpi-value { color: var(--amber); }
    .kpi-rose .kpi-value { color: var(--rose); }

    /* Content grid */
    .content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      padding: 0 2rem 2rem;
    }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 1.25rem;
    }
    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .panel-header h2 { font-size: 0.95rem; font-weight: 600; color: var(--text-1); }
    .panel-badge {
      background: var(--surface2);
      border: 1px solid var(--border);
      color: var(--text-2);
      font-size: 0.7rem;
      padding: 3px 10px;
      border-radius: 99px;
    }
    .link-btn {
      font-size: 0.75rem;
      color: var(--blue);
      background: none;
      border: none;
      cursor: pointer;
      font-weight: 500;
    }
    .link-btn:hover { text-decoration: underline; }

    /* Action list */
    .action-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .action-row {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding: 0.8rem 0.8rem;
      border-radius: var(--radius);
      border: 1px solid transparent;
      background: transparent;
      cursor: pointer;
      width: 100%;
      text-align: left;
    }
    .action-row:hover { background: var(--surface2); border-color: var(--border); }
    .action-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .action-text { flex: 1; }
    .action-title { font-size: 0.85rem; font-weight: 600; color: var(--text-1); }
    .action-sub { font-size: 0.75rem; color: var(--text-2); }
    .action-arrow { color: var(--text-2); font-size: 0.9rem; }
    .action-row:hover .action-arrow { transform: translateX(2px); }
    .dot-blue { background: var(--blue); }
    .dot-emerald { background: var(--emerald); }
    .dot-amber { background: var(--amber); }
    .dot-rose { background: var(--rose); }

    /* Activity feed */
    .activity-feed { list-style: none; display: flex; flex-direction: column; gap: 0; }
    .feed-item {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding: 0.8rem 0;
      border-bottom: 1px solid var(--border);
    }
    .feed-item:last-child { border-bottom: none; }
    .feed-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .feed-body { flex: 1; }
    .feed-title { font-size: 0.8rem; color: var(--text-1); font-weight: 500; }
    .feed-time { font-size: 0.7rem; color: var(--text-2); margin-top: 2px; }
    .feed-tag {
      font-size: 0.68rem;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 99px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .tag-blue { background: rgba(37,99,235,0.1); color: var(--blue); }
    .tag-emerald { background: rgba(16,185,129,0.1); color: var(--emerald); }
    .tag-amber { background: rgba(217,119,6,0.1); color: var(--amber); }
    .tag-rose { background: rgba(239,68,68,0.1); color: var(--rose); }

    /* Bar chart */
    .panel-chart { grid-column: 1; }
    .bar-chart {
      display: flex;
      gap: 8px;
      align-items: flex-end;
      height: 120px;
    }
    .bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; }
    .bar-wrap { flex: 1; width: 100%; display: flex; align-items: flex-end; }
    .bar-fill {
      width: 100%;
      border-radius: 6px 6px 0 0;
      background: rgba(37,99,235,0.2);
      transition: height 0.4s;
    }
    .bar-fill.bar-peak { background: var(--blue); }
    .bar-label { font-size: 0.65rem; color: var(--text-2); }

    /* Donut */
    .panel-donut { grid-column: 2; grid-row: 2; }
    .donut-wrap { display: flex; align-items: center; gap: 1.5rem; }
    .donut-svg { width: 120px; flex-shrink: 0; }
    .donut-center-val {
      font-size: 22px;
      font-weight: 700;
      fill: var(--text-1);
      font-family: 'Inter', system-ui;
    }
    .donut-center-lbl {
      font-size: 9px;
      fill: var(--text-2);
      font-family: 'Inter', system-ui;
    }
    .legend { list-style: none; display: flex; flex-direction: column; gap: 0.5rem; }
    .legend li { display: flex; align-items: center; gap: 8px; font-size: 0.75rem; color: var(--text-2); }
    .leg-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .legend li strong { color: var(--text-1); margin-left: auto; padding-left: 1rem; }

    /* Modal */
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.4);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 1rem;
    }
    .modal {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      width: 100%;
      max-width: 520px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 35px -12px rgba(0,0,0,0.1);
    }
    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.2rem 1.5rem;
      border-bottom: 1px solid var(--border);
    }
    .modal-title-row { display: flex; align-items: center; gap: 10px; }
    .modal-icon {
      width: 34px; height: 34px;
      background: rgba(37,99,235,0.1);
      color: var(--blue);
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1rem;
    }
    .modal-head h3 { font-size: 1rem; font-weight: 600; color: var(--text-1); }
    .close-btn {
      background: var(--surface2);
      border: 1px solid var(--border);
      color: var(--text-2);
      width: 32px; height: 32px;
      border-radius: 50%;
      font-size: 0.8rem;
      cursor: pointer;
    }
    .close-btn:hover { background: var(--rose); border-color: var(--rose); color: white; }
    .modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
    .modal-foot {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding: 1rem 1.5rem 1.5rem;
      border-top: 1px solid var(--border);
    }
    .modal-msg {
      margin: 0 1.5rem 1.5rem;
      font-size: 0.75rem;
      background: rgba(37,99,235,0.08);
      border: 1px solid rgba(37,99,235,0.2);
      color: var(--blue);
      padding: 0.6rem 1rem;
      border-radius: 10px;
    }

    /* Form fields */
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field label { font-size: 0.75rem; font-weight: 600; color: var(--text-2); text-transform: uppercase; letter-spacing: 0.05em; }
    .field-input {
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 0.65rem 0.85rem;
      font-size: 0.85rem;
      color: var(--text-1);
      font-family: inherit;
      outline: none;
    }
    .field-input:focus { border-color: var(--blue); }
    .input-row { display: flex; gap: 8px; }
    .pill-btn {
      background: rgba(37,99,235,0.08);
      border: 1px solid rgba(37,99,235,0.2);
      color: var(--blue);
      padding: 0.5rem 1rem;
      border-radius: 99px;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
    }
    .pill-btn:hover { background: rgba(37,99,235,0.15); }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.75rem;
      padding: 5px 12px;
      border-radius: 99px;
    }
    .chip-success { background: rgba(16,185,129,0.1); color: var(--emerald); border: 1px solid rgba(16,185,129,0.2); }
    .chip-error { background: rgba(239,68,68,0.1); color: var(--rose); border: 1px solid rgba(239,68,68,0.2); }
    .chip-info { background: rgba(37,99,235,0.08); color: var(--blue); border: 1px solid rgba(37,99,235,0.2); }

    .toggle-field { flex-direction: row; align-items: center; gap: 1rem; flex-wrap: wrap; }
    .toggle-label { font-size: 0.8rem; color: var(--text-2); font-weight: 500; }
    .toggle { position: relative; display: inline-block; width: 44px; height: 24px; }
    .toggle input { opacity: 0; width: 0; height: 0; }
    .track {
      position: absolute; inset: 0;
      background: var(--surface2);
      border: 1px solid var(--border);
      border-radius: 99px;
      cursor: pointer;
    }
    .thumb {
      position: absolute;
      top: 3px; left: 3px;
      width: 16px; height: 16px;
      border-radius: 50%;
      background: var(--text-2);
      transition: 0.25s;
    }
    input:checked ~ .track { background: rgba(37,99,235,0.1); border-color: var(--blue); }
    input:checked ~ .track .thumb { background: var(--blue); transform: translateX(20px); }
    .toggle-status { font-size: 0.8rem; color: var(--text-2); }

    .file-zone {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: var(--surface2);
      border: 1px dashed var(--border);
      border-radius: 10px;
      padding: 0.7rem 1rem;
      font-size: 0.8rem;
      color: var(--text-2);
      cursor: pointer;
    }
    .file-zone:hover { border-color: var(--blue); color: var(--text-1); }
    .file-icon {
      width: 30px; height: 30px;
      background: rgba(37,99,235,0.1);
      color: var(--blue);
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1rem;
      flex-shrink: 0;
    }

    .primary-btn {
      background: linear-gradient(135deg, #2563EB, #1E40AF);
      color: white;
      border: none;
      padding: 0.65rem 1.5rem;
      border-radius: 10px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .primary-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37,99,235,0.2); }
    .primary-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .ghost-btn {
      background: var(--surface2);
      border: 1px solid var(--border);
      color: var(--text-2);
      padding: 0.65rem 1.25rem;
      border-radius: 10px;
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
    }
    .ghost-btn:hover { background: var(--surface); color: var(--text-1); }

    /* Responsive */
    @media (max-width: 900px) {
      .sidebar { display: none; }
      .kpi-strip { grid-template-columns: repeat(2, 1fr); }
      .content-grid { grid-template-columns: 1fr; }
      .panel-donut { grid-column: 1; grid-row: auto; }
    }
    @media (max-width: 600px) {
      .kpi-strip { grid-template-columns: 1fr 1fr; padding: 1rem; }
      .content-grid { padding: 0 1rem 1rem; }
      .topbar { padding: 1rem; }
    }
  `]
})
export class ReturnsListComponent implements OnInit {
  currentUser: User | null = null;
  today = new Date();

  chartData = [
    { day: 'Lu', pct: 40, peak: false },
    { day: 'Ma', pct: 65, peak: false },
    { day: 'Me', pct: 35, peak: false },
    { day: 'Je', pct: 90, peak: true  },
    { day: 'Ve', pct: 55, peak: false },
    { day: 'Sa', pct: 20, peak: false },
    { day: 'Di', pct: 50, peak: false },
  ];

  // Return modal
  showReturnModal = false;
  productCode = '';
  foundProduct: ProductDTO | null = null;
  productError = '';
  clientId = '';
  clientEmail = '';
  orderDate = '';
  useAlternateClient = false;
  raison = '';
  selectedFile: File | null = null;
  returnLoading = false;
  returnMessage = '';

  // Purchase modal
  showPurchaseModal = false;
  purchaseOrderId = '';
  purchaseProductCode = '';
  purchaseQuantity = 1;
  purchaseDate = '';
  purchaseLoading = false;
  purchaseMessage = '';

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  stats = { returns: 0, orders: 0 };

  constructor(
    private authService: AuthService,
    private productService: ProductApiService,
    private userService: UserService,
    private uploadService: UploadService,
    private returnsService: ReturnsService,
    private saleOrderService: SaleOrderService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.syncDefaultClient();
    this.loadStats();
  }

  loadStats(): void {
    this.returnsService.getAll().subscribe({
      next: (returns) => {
        this.stats.returns = returns.length;
        this.cdr.detectChanges();
      },
      error: () => { this.stats.returns = 0; }
    });
  }

  syncDefaultClient(): void {
    this.clientId = this.currentUser?.id ? String(this.currentUser.id) : '';
  }

  // ── Return modal ──
  openReturnModal(): void { this.resetReturnForm(); this.showReturnModal = true; }
  closeReturnModal(): void { this.showReturnModal = false; this.resetReturnForm(); }

  resetReturnForm(): void {
    this.productCode = ''; this.foundProduct = null; this.productError = '';
    this.clientId = ''; this.clientEmail = ''; this.orderDate = '';
    this.useAlternateClient = false; this.raison = '';
    this.selectedFile = null; this.returnMessage = ''; this.returnLoading = false;
    if (this.fileInput) this.fileInput.nativeElement.value = '';
    this.syncDefaultClient();
  }

  lookupProduct(): void {
    if (!this.productCode) { this.productError = 'Entrez un code produit.'; return; }
    this.productService.getByCode(this.productCode).subscribe({
      next: (p: ProductDTO) => { this.foundProduct = p; this.productError = ''; },
      error: () => { this.foundProduct = null; this.productError = 'Produit non trouvé.'; }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (file) this.selectedFile = file;
  }

  submitReturn(): void {
    if (!this.foundProduct) { this.returnMessage = 'Vérifiez d’abord le produit.'; return; }

    const doCreate = (clientIdNum: number, imageUrl?: string) => {
      const payload: any = {
        produit: { id: this.foundProduct!.id }, client: { id: clientIdNum },
        raison: this.raison || '', orderDate: this.orderDate || undefined,
        clientEmail: this.useAlternateClient ? this.clientEmail : undefined
      };
      if (imageUrl) payload.imageRetourUrl = imageUrl;
      this.returnsService.create(payload).subscribe({
        next: () => { this.returnMessage = '✅ Retour créé avec succès.'; setTimeout(() => this.closeReturnModal(), 1500); },
        error: () => { this.returnMessage = '❌ Erreur lors de la création.'; this.returnLoading = false; }
      });
    };

    const submitWithClient = (clientIdNum: number) => {
      this.returnLoading = true;
      if (this.selectedFile) {
        this.uploadService.upload(this.selectedFile).subscribe({
          next: res => { doCreate(clientIdNum, res.url || ('/api/uploads/files/' + res.filename)); this.returnLoading = false; },
          error: () => { this.returnMessage = 'Erreur upload photo.'; this.returnLoading = false; }
        });
      } else { doCreate(clientIdNum); this.returnLoading = false; }
    };

    if (!this.useAlternateClient) {
      if (!this.currentUser?.id) { this.returnMessage = 'Client actif non identifié.'; return; }
      submitWithClient(this.currentUser.id); return;
    }
    if (!this.clientEmail) { this.returnMessage = 'Email client requis.'; return; }
    this.userService.getByEmail(this.clientEmail).subscribe({
      next: user => submitWithClient(user.id),
      error: () => { this.returnMessage = 'Client introuvable pour cet email.'; }
    });
  }

  // ── Purchase modal ──
  openPurchaseModal(): void { this.resetPurchaseForm(); this.showPurchaseModal = true; }
  closePurchaseModal(): void { this.showPurchaseModal = false; this.resetPurchaseForm(); }

  resetPurchaseForm(): void {
    this.purchaseOrderId = `ORD-${Date.now()}`; this.purchaseProductCode = '';
    this.purchaseQuantity = 1; this.purchaseDate = new Date().toISOString().slice(0, 16);
    this.purchaseMessage = ''; this.purchaseLoading = false;
  }

  submitPurchase(): void {
    if (!this.purchaseProductCode) { this.purchaseMessage = 'Entrez un code produit.'; return; }
    const clientId = this.currentUser?.id;
    if (!clientId) { this.purchaseMessage = 'Client non identifié.'; return; }
    this.purchaseLoading = true;
    const payload = {
      orderId: this.purchaseOrderId || `ORD-${Date.now()}`, clientId,
      orderDate: this.purchaseDate ? new Date(this.purchaseDate).toISOString() : undefined,
      items: [{ productCode: this.purchaseProductCode, quantity: Number(this.purchaseQuantity || 1) }]
    };
    this.saleOrderService.create(payload).subscribe({
      next: () => { this.purchaseMessage = 'Commande enregistrée !'; setTimeout(() => this.closePurchaseModal(), 1500); this.purchaseLoading = false; },
      error: () => { this.purchaseMessage = 'Erreur lors de la commande.'; this.purchaseLoading = false; }
    });
  }
}