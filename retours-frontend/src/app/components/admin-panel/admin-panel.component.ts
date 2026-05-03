import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductApiService, ProductDTO } from '../../services/product-api.service';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-panel-container">
      <!-- Tabs only (header removed) -->
      <div class="tabs-wrapper">
        <div class="tabs">
          <button
            *ngFor="let tab of ['users', 'products', 'analytics']"
            [ngClass]="{ active: activeTab === tab }"
            (click)="switchTab(tab)"
            class="tab-button"
          >
            <i [class]="tab === 'users' ? 'fas fa-users' : (tab === 'products' ? 'fas fa-boxes' : 'fas fa-chart-line')"></i>
            <span>{{ tab === 'users' ? 'Utilisateurs' : tab === 'products' ? 'Produits' : 'Analytique' }}</span>
            <div class="tab-indicator"></div>
          </button>
        </div>
      </div>

      <!-- Content -->
      <div class="content">
        <!-- Users Tab -->
        <div *ngIf="activeTab === 'users'" class="tab-content fade-in">
          <div class="section-header">
            <div class="section-title">
              <i class="fas fa-user-astronaut"></i>
              <div>
                <h3>Gestion des Utilisateurs</h3>
                <p>Gérez les comptes et les permissions</p>
              </div>
            </div>
            <button class="btn-primary" (click)="createUser()">
              <i class="fas fa-plus-circle"></i>
              <span>Nouvel Utilisateur</span>
            </button>
          </div>

          <!-- users content (unchanged) -->
          <div *ngIf="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Chargement des utilisateurs...</p>
          </div>

          <div *ngIf="!loading && users.length === 0" class="empty-state">
            <i class="fas fa-user-slash"></i>
            <h4>Aucun utilisateur trouvé</h4>
            <p>Commencez par ajouter votre premier utilisateur</p>
          </div>

          <div *ngIf="!loading && users.length > 0" class="users-grid">
            <div *ngFor="let user of users" class="user-card">
              <div class="card-header">
                <div class="user-avatar" [class.active]="user.actif">
                  <span>{{ getUserInitials(user.nom) }}</span>
                </div>
                <div class="user-badge" [class]="user.role.toLowerCase()">
                  <i class="fas fa-shield-alt"></i>
                  <span>{{ user.role }}</span>
                </div>
              </div>
              <div class="card-body">
                <h4 class="user-name">{{ user.nom }}</h4>
                <p class="user-email">
                  <i class="fas fa-envelope"></i>
                  {{ user.email }}
                </p>
                <div class="user-status">
                  <div class="status-indicator" [class.active]="user.actif"></div>
                  <span>{{ user.actif ? 'Actif' : 'Inactif' }}</span>
                </div>
              </div>
              <div class="card-footer">
                <button class="btn-icon" (click)="editUser(user.id)" title="Modifier">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon danger" (click)="deactivateUser(user.id)" title="Désactiver">
                  <i class="fas fa-user-lock"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Products Tab (unchanged) -->
        <div *ngIf="activeTab === 'products'" class="tab-content fade-in">
          <div class="section-header">
            <div class="section-title">
              <i class="fas fa-gem"></i>
              <div>
                <h3>Catalogue Produits</h3>
                <p>Gérez votre inventaire de produits</p>
              </div>
            </div>
            <button class="btn-primary" (click)="openProductForm()">
              <i class="fas fa-plus-circle"></i>
              <span>Nouveau Produit</span>
            </button>
          </div>

          <div *ngIf="productFormVisible" class="product-form-card">
            <div class="product-form-header">
              <h4>{{ editingProductId ? 'Modifier le produit' : 'Créer un produit' }}</h4>
              <button class="btn-icon" (click)="closeProductForm()" title="Fermer">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <div class="product-form-grid">
              <div class="form-field">
                <label>Code</label>
                <input [(ngModel)]="productForm.code" placeholder="PRD-2026-000123" />
              </div>
              <div class="form-field">
                <label>Nom</label>
                <input [(ngModel)]="productForm.nom" placeholder="Nom du produit" />
              </div>
              <div class="form-field full-width">
                <label>Description</label>
                <textarea [(ngModel)]="productForm.description" rows="3" placeholder="Description produit"></textarea>
              </div>
              <div class="form-field">
                <label>Prix</label>
                <input type="number" step="0.01" [(ngModel)]="productForm.prix" />
              </div>
              <div class="form-field">
                <label>Stock initial</label>
                <input type="number" min="0" [(ngModel)]="productForm.stockActuel" />
              </div>
              <div class="form-field full-width">
                <label>URL image</label>
                <input [(ngModel)]="productForm.imageUrl" placeholder="https://..." />
              </div>
            </div>

            <div class="product-form-actions">
              <button class="btn-primary" (click)="saveProduct()">
                <i class="fas fa-save"></i>
                <span>{{ editingProductId ? 'Mettre à jour' : 'Créer' }}</span>
              </button>
              <button class="btn-secondary" (click)="resetProductForm()">Réinitialiser</button>
            </div>

            <div *ngIf="productMessage" class="form-message">{{ productMessage }}</div>
          </div>

          <div *ngIf="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Chargement des produits...</p>
          </div>

          <div *ngIf="!loading && products.length === 0" class="empty-state">
            <i class="fas fa-box-open"></i>
            <h4>Aucun produit trouvé</h4>
            <p>Ajoutez votre premier produit au catalogue</p>
          </div>

          <div *ngIf="!loading && products.length > 0" class="products-grid">
            <div *ngFor="let product of products" class="product-card">
              <div class="product-badge">{{ product.code }}</div>
              <div class="product-icon">
                <i class="fas fa-box"></i>
              </div>
              <h4 class="product-name">{{ product.nom }}</h4>
              <div class="product-price">
                <span class="price">{{ product.prix }} €</span>
                <span class="tax">HT</span>
              </div>
              <div class="product-stock">
                <div class="stock-bar">
                  <div class="stock-fill" [style.width.%]="(product.stockActuel / 150) * 100"></div>
                </div>
                <span class="stock-value" [class.low]="product.stockActuel < 10">
                  <i class="fas fa-boxes"></i> {{ product.stockActuel }} unités
                </span>
              </div>
              <div class="product-actions">
                <button class="btn-sm" (click)="editProduct(product.id)">
                  <i class="fas fa-pen"></i> Modifier
                </button>
                <button class="btn-sm danger" (click)="deleteProduct(product.id)">
                  <i class="fas fa-trash"></i> Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Analytics Tab (unchanged) -->
        <div *ngIf="activeTab === 'analytics'" class="tab-content fade-in">
          <div class="section-header">
            <div class="section-title">
              <i class="fas fa-chart-pie"></i>
              <div>
                <h3>Analytique Avancée</h3>
                <p>Visualisez vos performances</p>
              </div>
            </div>
          </div>

          <div class="analytics-dashboard">
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-icon blue">
                  <i class="fas fa-undo-alt"></i>
                </div>
                <div class="stat-info">
                  <h4>Retours Traités</h4>
                  <div class="stat-value">1,284</div>
                  <div class="stat-trend positive">
                    <i class="fas fa-arrow-up"></i> +12.5%
                  </div>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon purple">
                  <i class="far fa-clock"></i>
                </div>
                <div class="stat-info">
                  <h4>Temps Moyen</h4>
                  <div class="stat-value">1.8 <span>jours</span></div>
                  <div class="stat-trend positive">
                    <i class="fas fa-arrow-down"></i> -0.4j
                  </div>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon green">
                  <i class="fas fa-percent"></i>
                </div>
                <div class="stat-info">
                  <h4>Taux d'Approbation</h4>
                  <div class="stat-value">94.7<span>%</span></div>
                  <div class="stat-trend positive">
                    <i class="fas fa-arrow-up"></i> +5.2%
                  </div>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon orange">
                  <i class="fas fa-user-check"></i>
                </div>
                <div class="stat-info">
                  <h4>Utilisateurs Actifs</h4>
                  <div class="stat-value">{{ getActiveUsersCount() }}</div>
                  <div class="stat-trend neutral">
                    <i class="fas fa-chart-line"></i> Stable
                  </div>
                </div>
              </div>
            </div>

            <div class="charts-section">
              <div class="chart-card">
                <div class="chart-header">
                  <h4><i class="fas fa-chart-line"></i> Évolution Mensuelle</h4>
                  <select class="chart-select">
                    <option>6 derniers mois</option>
                    <option>Cette année</option>
                  </select>
                </div>
                <div class="chart-placeholder">
                  <div class="mini-chart">
                    <div class="bar" style="height: 45px;"></div>
                    <div class="bar" style="height: 68px;"></div>
                    <div class="bar" style="height: 52px;"></div>
                    <div class="bar" style="height: 89px;"></div>
                    <div class="bar" style="height: 74px;"></div>
                    <div class="bar" style="height: 92px;"></div>
                  </div>
                  <p class="chart-note">Croissance de +24% ce trimestre</p>
                </div>
              </div>
              <div class="chart-card">
                <div class="chart-header">
                  <h4><i class="fas fa-chart-pie"></i> Répartition</h4>
                </div>
                <div class="donut-placeholder">
                  <div class="donut-chart">
                    <svg viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="#E5E7EB" stroke-width="10"/>
                      <circle cx="50" cy="50" r="45" fill="none" stroke="#5b7cff" stroke-width="10" stroke-dasharray="283" stroke-dashoffset="85" transform="rotate(-90 50 50)"/>
                      <circle cx="50" cy="50" r="45" fill="none" stroke="#00c9a7" stroke-width="10" stroke-dasharray="283" stroke-dashoffset="198" transform="rotate(90 50 50)"/>
                    </svg>
                  </div>
                  <div class="legend">
                    <span><i class="fas fa-circle" style="color: #5b7cff;"></i> Produits (68%)</span>
                    <span><i class="fas fa-circle" style="color: #00c9a7;"></i> Services (32%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    :host {
      display: block;
      font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(145deg, #F4F7FC 0%, #EFF3F8 100%);
      min-height: 100vh;
    }

    .admin-panel-container {
      max-width: 1440px;
      margin: 0 auto;
      padding: 1.5rem;
    }

    /* Tabs (light) */
    .tabs-wrapper {
      margin-bottom: 2rem;
    }

    .tabs {
      display: flex;
      gap: 0.5rem;
      background: #FFFFFF;
      border-radius: 1rem;
      padding: 0.5rem;
      border: 1px solid #F3F4F6;
      box-shadow: 0 1px 2px rgba(0,0,0,0.02);
    }

    .tab-button {
      flex: 1;
      background: transparent;
      border: none;
      padding: 1rem 1.5rem;
      font-family: 'Inter', sans-serif;
      font-weight: 600;
      font-size: 0.95rem;
      border-radius: 0.75rem;
      color: #6B7280;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      position: relative;
      overflow: hidden;
    }

    .tab-button i {
      font-size: 1.1rem;
    }

    .tab-indicator {
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 0;
      height: 3px;
      background: linear-gradient(90deg, #2563EB, #3B82F6);
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .tab-button.active {
      background: #F3F4F6;
      color: #1F2937;
    }

    .tab-button.active .tab-indicator {
      width: 60%;
    }

    .tab-button:hover:not(.active) {
      background: #F9FAFB;
      color: #374151;
    }

    /* Content card */
    .content {
      background: #FFFFFF;
      border-radius: 1.5rem;
      padding: 2rem;
      box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.02);
      border: 1px solid #F3F4F6;
    }

    /* Rest of the styles (unchanged from your original) */
    .product-form-card {
      margin: 1.5rem 0 2rem;
      padding: 1.5rem;
      border: 1px solid #E5E7EB;
      border-radius: 1rem;
      background: linear-gradient(180deg, #FCFCFD 0%, #F9FAFB 100%);
    }

    .product-form-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .product-form-header h4 {
      font-size: 1.05rem;
      color: #111827;
    }

    .btn-secondary {
      border: 1px solid #D1D5DB;
      background: #FFFFFF;
      color: #374151;
      padding: 0.75rem 1rem;
      border-radius: 999px;
      cursor: pointer;
      font-weight: 600;
    }

    .product-form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .form-field.full-width {
      grid-column: 1 / -1;
    }

    .form-field label {
      font-size: 0.8rem;
      font-weight: 600;
      color: #4B5563;
    }

    .form-field input,
    .form-field textarea {
      border: 1px solid #D1D5DB;
      border-radius: 0.85rem;
      padding: 0.85rem 1rem;
      font: inherit;
      background: #FFFFFF;
      color: #111827;
    }

    .product-form-actions {
      display: flex;
      gap: 0.75rem;
      margin-top: 1rem;
      flex-wrap: wrap;
    }

    .form-message {
      margin-top: 0.85rem;
      color: #2563EB;
      font-weight: 600;
    }

    .tab-content {
      animation: fadeIn 0.4s ease-out;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    /* Section Header */
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #F3F4F6;
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .section-title > i {
      font-size: 2rem;
      color: #2563EB;
    }

    .section-title h3 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #1F2937;
      margin-bottom: 0.2rem;
    }

    .section-title p {
      font-size: 0.85rem;
      color: #6B7280;
    }

    /* Buttons */
    .btn-primary {
      background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%);
      border: none;
      padding: 0.8rem 1.8rem;
      border-radius: 2rem;
      font-weight: 600;
      font-family: 'Inter', sans-serif;
      font-size: 0.9rem;
      color: white;
      cursor: pointer;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      box-shadow: 0 8px 20px rgba(37,99,235,0.15);
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 25px rgba(37,99,235,0.25);
    }

    .btn-sm {
      background: #F3F4F6;
      border: 1px solid #E5E7EB;
      padding: 0.5rem 1rem;
      border-radius: 0.5rem;
      font-size: 0.8rem;
      font-weight: 500;
      color: #1F2937;
      cursor: pointer;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    .btn-sm:hover {
      background: #E5E7EB;
      border-color: #D1D5DB;
    }

    .btn-sm.danger {
      background: #FEF2F2;
      border-color: #FEE2E2;
      color: #DC2626;
    }

    .btn-sm.danger:hover {
      background: #FEE2E2;
      border-color: #FECACA;
    }

    .btn-icon {
      background: #F9FAFB;
      border: 1px solid #F3F4F6;
      width: 36px;
      height: 36px;
      border-radius: 0.5rem;
      cursor: pointer;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #6B7280;
    }

    .btn-icon:hover {
      background: #F3F4F6;
      color: #2563EB;
    }

    .btn-icon.danger:hover {
      background: #FEF2F2;
      color: #DC2626;
    }

    /* Loading & Empty States */
    .loading-state, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem;
      gap: 1rem;
      text-align: center;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #E5E7EB;
      border-top-color: #2563EB;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .empty-state i {
      font-size: 4rem;
      color: #D1D5DB;
    }

    .empty-state h4 {
      font-size: 1.2rem;
      color: #6B7280;
    }

    .empty-state p {
      color: #9CA3AF;
      font-size: 0.9rem;
    }

    /* Users Grid */
    .users-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 1.5rem;
    }

    .user-card {
      background: #FFFFFF;
      border-radius: 1rem;
      padding: 1.5rem;
      border: 1px solid #F3F4F6;
      transition: all 0.3s ease;
      box-shadow: 0 1px 2px rgba(0,0,0,0.02);
    }

    .user-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px -12px rgba(0, 0, 0, 0.1);
      border-color: #E5E7EB;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .user-avatar {
      width: 56px;
      height: 56px;
      background: linear-gradient(135deg, #E5E7EB, #D1D5DB);
      border-radius: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1.2rem;
      color: #4B5563;
      transition: all 0.3s;
    }

    .user-avatar.active {
      background: linear-gradient(135deg, #2563EB, #1E40AF);
      color: white;
      box-shadow: 0 4px 12px rgba(37,99,235,0.2);
    }

    .user-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.3rem 0.8rem;
      border-radius: 2rem;
      font-size: 0.7rem;
      font-weight: 600;
    }

    .user-badge.administrateur {
      background: #EFF6FF;
      color: #1D4ED8;
    }

    .user-badge.gestionnaire {
      background: #ECFDF5;
      color: #059669;
    }

    .user-badge.moderateur {
      background: #FFFBEB;
      color: #D97706;
    }

    .user-badge.superviseur {
      background: #F5F3FF;
      color: #7C3AED;
    }

    .user-badge.utilisateur {
      background: #F3F4F6;
      color: #4B5563;
    }

    .card-body {
      margin-bottom: 1rem;
    }

    .user-name {
      font-size: 1.1rem;
      font-weight: 600;
      color: #1F2937;
      margin-bottom: 0.5rem;
    }

    .user-email {
      font-size: 0.85rem;
      color: #6B7280;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.8rem;
    }

    .user-email i {
      font-size: 0.8rem;
      color: #2563EB;
    }

    .user-status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8rem;
      color: #6B7280;
    }

    .status-indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #9CA3AF;
    }

    .status-indicator.active {
      background: #10B981;
      box-shadow: 0 0 6px #10B981;
    }

    .card-footer {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      padding-top: 0.8rem;
      border-top: 1px solid #F3F4F6;
    }

    /* Products Grid */
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .product-card {
      background: #FFFFFF;
      border-radius: 1rem;
      padding: 1.5rem;
      border: 1px solid #F3F4F6;
      text-align: center;
      transition: all 0.3s ease;
      position: relative;
      box-shadow: 0 1px 2px rgba(0,0,0,0.02);
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px -12px rgba(0, 0, 0, 0.1);
      border-color: #E5E7EB;
    }

    .product-badge {
      position: absolute;
      top: 1rem;
      left: 1rem;
      background: #EFF6FF;
      padding: 0.2rem 0.6rem;
      border-radius: 0.5rem;
      font-size: 0.7rem;
      font-weight: 600;
      color: #1D4ED8;
    }

    .product-icon i {
      font-size: 3rem;
      color: #2563EB;
      margin: 1rem 0;
    }

    .product-name {
      font-size: 1.1rem;
      font-weight: 600;
      color: #1F2937;
      margin-bottom: 0.5rem;
    }

    .product-price {
      display: flex;
      align-items: baseline;
      justify-content: center;
      gap: 0.3rem;
      margin-bottom: 1rem;
    }

    .price {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1E40AF;
    }

    .tax {
      font-size: 0.7rem;
      color: #6B7280;
    }

    .product-stock {
      margin-bottom: 1rem;
    }

    .stock-bar {
      width: 100%;
      height: 4px;
      background: #F3F4F6;
      border-radius: 2px;
      overflow: hidden;
      margin-bottom: 0.5rem;
    }

    .stock-fill {
      height: 100%;
      background: linear-gradient(90deg, #10B981, #2563EB);
      border-radius: 2px;
      transition: width 0.3s;
    }

    .stock-value {
      font-size: 0.75rem;
      color: #6B7280;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.3rem;
    }

    .stock-value.low {
      color: #D97706;
    }

    .product-actions {
      display: flex;
      gap: 0.5rem;
      justify-content: center;
    }

    /* Analytics Dashboard */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: #FFFFFF;
      border: 1px solid #F3F4F6;
      border-radius: 1rem;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: all 0.3s;
      box-shadow: 0 1px 2px rgba(0,0,0,0.02);
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px -8px rgba(0, 0, 0, 0.08);
      border-color: #E5E7EB;
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-icon i {
      font-size: 1.8rem;
    }

    .stat-icon.blue {
      background: #EFF6FF;
      color: #2563EB;
    }

    .stat-icon.purple {
      background: #F5F3FF;
      color: #7C3AED;
    }

    .stat-icon.green {
      background: #ECFDF5;
      color: #10B981;
    }

    .stat-icon.orange {
      background: #FFFBEB;
      color: #D97706;
    }

    .stat-info h4 {
      font-size: 0.8rem;
      font-weight: 500;
      color: #6B7280;
      margin-bottom: 0.3rem;
    }

    .stat-value {
      font-size: 1.8rem;
      font-weight: 700;
      color: #1F2937;
      margin-bottom: 0.2rem;
    }

    .stat-value span {
      font-size: 0.9rem;
      font-weight: 400;
      color: #6B7280;
    }

    .stat-trend {
      font-size: 0.7rem;
      display: flex;
      align-items: center;
      gap: 0.2rem;
    }

    .stat-trend.positive {
      color: #10B981;
    }

    .stat-trend.neutral {
      color: #D97706;
    }

    /* Charts Section */
    .charts-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .chart-card {
      background: #FFFFFF;
      border: 1px solid #F3F4F6;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 1px 2px rgba(0,0,0,0.02);
    }

    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .chart-header h4 {
      font-size: 1rem;
      font-weight: 600;
      color: #1F2937;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .chart-select {
      background: #F9FAFB;
      border: 1px solid #E5E7EB;
      padding: 0.3rem 0.8rem;
      border-radius: 0.5rem;
      color: #1F2937;
      font-size: 0.8rem;
      cursor: pointer;
    }

    .mini-chart {
      display: flex;
      align-items: flex-end;
      justify-content: space-around;
      height: 120px;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .mini-chart .bar {
      flex: 1;
      background: linear-gradient(180deg, #2563EB, #1E40AF);
      border-radius: 4px 4px 0 0;
      transition: height 0.3s;
    }

    .chart-note {
      text-align: center;
      font-size: 0.8rem;
      color: #6B7280;
      margin-top: 0.5rem;
    }

    .donut-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .donut-chart {
      width: 150px;
      height: 150px;
    }

    .legend {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }

    .legend span {
      font-size: 0.8rem;
      color: #6B7280;
      display: flex;
      align-items: center;
      gap: 0.3rem;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .admin-panel-container {
        padding: 1rem;
      }
      .content {
        padding: 1rem;
      }
      .tabs {
        flex-direction: column;
      }
      .tab-button {
        justify-content: flex-start;
      }
      .users-grid,
      .products-grid {
        grid-template-columns: 1fr;
      }
      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AdminPanelComponent implements OnInit {
  activeTab = 'users';
  users: any[] = [];
  products: any[] = [];
  loading = false;
  productFormVisible = false;
  editingProductId: number | null = null;
  productMessage = '';
  productForm: ProductDTO = this.emptyProductForm();

  constructor(private productService: ProductApiService) {}

  ngOnInit(): void {
    this.loadMockUsers();
    this.loadProducts();
  }

  loadMockUsers(): void {
    this.users = [
      { id: 1, nom: "Alexandra Martin", email: "alexandra.martin@prestige.com", role: "Administrateur", actif: true },
      { id: 2, nom: "Thomas Dubois", email: "thomas.dubois@elegance.fr", role: "Gestionnaire", actif: true },
      { id: 3, nom: "Camille Renard", email: "camille.renard@luxe.io", role: "Modérateur", actif: false },
      { id: 4, nom: "Jonathan Mercier", email: "j.mercier@studio.com", role: "Utilisateur", actif: true },
      { id: 5, nom: "Sophie Lambert", email: "sophie.lambert@design.com", role: "Superviseur", actif: true }
    ];
  }

  loadProducts(): void {
    this.loading = true;
    this.productService.getAll().subscribe({
      next: products => {
        this.products = products;
        this.loading = false;
      },
      error: () => {
        this.products = [];
        this.loading = false;
      }
    });
  }

  switchTab(tab: string): void {
    this.activeTab = tab;
  }

  createUser(): void {
    const newId = Date.now();
    this.users.push({
      id: newId,
      nom: "Nouvel Utilisateur",
      email: "nouveau@exemple.com",
      role: "Utilisateur",
      actif: true
    });
  }

  editUser(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (user) {
      const newName = prompt("Modifier le nom de l'utilisateur", user.nom);
      if (newName && newName.trim()) user.nom = newName.trim();
    }
  }

  deactivateUser(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (user) user.actif = !user.actif;
  }

  openProductForm(): void {
    this.productFormVisible = true;
    this.productMessage = '';
    if (!this.editingProductId) {
      this.productForm = this.emptyProductForm();
    }
  }

  closeProductForm(): void {
    this.productFormVisible = false;
  }

  resetProductForm(): void {
    this.editingProductId = null;
    this.productForm = this.emptyProductForm();
    this.productMessage = '';
  }

  saveProduct(): void {
    if (!this.productForm.code || !this.productForm.nom) {
      this.productMessage = 'Le code et le nom sont obligatoires.';
      return;
    }

    const payload: ProductDTO = {
      ...this.productForm,
      prix: this.productForm.prix ? Number(this.productForm.prix) : undefined,
      stockActuel: this.productForm.stockActuel ? Number(this.productForm.stockActuel) : 0
    };

    const request = this.editingProductId
      ? this.productService.update(this.editingProductId, payload)
      : this.productService.create(payload);

    request.subscribe({
      next: () => {
        const wasEditing = this.editingProductId !== null;
        this.resetProductForm();
        this.productFormVisible = false;
        this.productMessage = wasEditing ? 'Produit mis à jour.' : 'Produit créé.';
        this.loadProducts();
      },
      error: () => {
        this.productMessage = 'Impossible d’enregistrer le produit.';
      }
    });
  }

  editProduct(productId: number): void {
    const product = this.products.find(p => p.id === productId);
    if (product) {
      this.editingProductId = productId;
      this.productForm = {
        id: product.id,
        code: product.code,
        nom: product.nom,
        description: product.description || '',
        prix: product.prix,
        stockActuel: product.stockActuel,
        imageUrl: product.imageUrl || ''
      };
      this.productFormVisible = true;
      this.productMessage = '';
    }
  }

  deleteProduct(productId: number): void {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) {
      this.productService.delete(productId).subscribe({
        next: () => this.loadProducts(),
        error: () => alert('Impossible de supprimer ce produit.')
      });
    }
  }

  getActiveUsersCount(): number {
    return this.users.filter(u => u.actif).length;
  }

  getUserInitials(fullName: string): string {
    const parts = fullName.split(' ');
    return (parts[0].charAt(0) + (parts[1]?.charAt(0) || '')).toUpperCase();
  }

  private emptyProductForm(): ProductDTO {
    return {
      code: '',
      nom: '',
      description: '',
      prix: 0,
      stockActuel: 0,
      imageUrl: ''
    };
  }
}