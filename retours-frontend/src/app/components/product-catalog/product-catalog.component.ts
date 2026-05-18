import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models';
import { ReviewService, ProductReview } from '../../services/review.service';
import { PurchaseService } from '../../services/purchase.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-catalog',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="catalog-container">
      <div class="catalog-header">
        <h2>Meilleurs Produits</h2>
        <a routerLink="/dashboard" class="view-all-link">Voir tous les produits →</a>
      </div>

      <!-- Loading Spinner -->
      <div *ngIf="loading" class="loading-container">
        <div class="spinner"></div>
        <p>Chargement des produits...</p>
      </div>

      <!-- Error Message -->
      <div *ngIf="error" class="error-message">
        <p>{{ error }}</p>
        <button (click)="loadProducts()" class="btn-retry">Réessayer</button>
      </div>

      <!-- Products Grid -->
      <div *ngIf="!loading && !error" class="products-grid">
        <div *ngFor="let product of products" class="product-card">
          <!-- Badge -->
          <div class="badge-container">
            <span *ngIf="product.stockActuel <= 5 && product.stockActuel > 0" class="badge badge-sale">-20%</span>
            <span *ngIf="!isInStock(product)" class="badge badge-out">Épuisé</span>
          </div>

          <!-- Product Image -->
          <div class="product-image">
            <img [src]="getProductImage(product)" [alt]="product.nom">
          </div>
          
          <!-- Product Info -->
          <div class="product-info">
            <!-- Price -->
            <div class="price-row">
              <span class="price">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="2" y="6" width="20" height="12" rx="2"/>
                  <circle cx="12" cy="12" r="2.5"/>
                  <path d="M6 8h2M16 16h2"/>
                </svg>
                {{ product.prix | number:'1.2-2' }} TND
              </span>
              <span class="old-price" *ngIf="product.stockActuel <= 5 && product.stockActuel > 0">
                {{ (product.prix * 1.2) | number:'1.2-2' }} TND
              </span>
            </div>

            <!-- Product Name -->
            <h3 class="product-name">{{ product.nom }}</h3>

            <!-- Rating -->
            <div class="rating">
              <span class="stars">{{ getStars(product.id) }}</span>
              <span class="review-count">({{ getReviewCount(product.id) }})</span>
            </div>

            <!-- Description -->
            <p class="product-description">{{ product.description }}</p>

            <!-- Buy Button -->
            <button 
              (click)="openBuyModal(product)" 
              class="btn-buy"
              [disabled]="!isInStock(product)">
              {{ isInStock(product) ? 'Acheter maintenant' : 'Indisponible' }}
            </button>
            
            <!-- Review Button -->
            <button 
              (click)="openReviewModal(product)" 
              class="btn-review"
              *ngIf="isInStock(product)">
              Laisser un avis
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading && !error && products.length === 0" class="empty-state">
        <div class="empty-icon">📦</div>
        <h3>Aucun produit disponible</h3>
        <p>Revenez plus tard pour découvrir nos produits</p>
      </div>
    </div>
    
    <!-- Review Modal -->
    <div *ngIf="showReviewModal" class="modal-overlay" (click)="closeReviewModal()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Laisser un avis</h3>
          <button class="modal-close" (click)="closeReviewModal()">×</button>
        </div>
        
        <div class="modal-body" *ngIf="selectedProductForReview">
          <h4>{{ selectedProductForReview.nom }}</h4>
          
          <div class="form-group">
            <label>Note *</label>
            <div class="star-rating">
              <span *ngFor="let star of [1,2,3,4,5]" 
                    class="star-btn" 
                    [class.active]="star <= newReview.rating"
                    (click)="newReview.rating = star">
                ★
              </span>
            </div>
          </div>
          
          <div class="form-group">
            <label>Commentaire *</label>
            <textarea [(ngModel)]="newReview.comment" rows="4" placeholder="Partagez votre expérience avec ce produit..."></textarea>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-secondary" (click)="closeReviewModal()">Annuler</button>
          <button class="btn-primary" (click)="submitReview()" [disabled]="!newReview.rating || !newReview.comment">
            Publier l'avis
          </button>
        </div>
      </div>
    </div>

    <!-- Buy Confirmation Modal -->
    <div *ngIf="showBuyModal" class="modal-overlay" (click)="!buyLoading && closeBuyModal()">
      <div class="modal-card buy-modal-card" (click)="$event.stopPropagation()">

        <!-- Success state -->
        <div *ngIf="buySuccess" class="buy-success-state">
          <div class="buy-success-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h3>Achat réussi !</h3>
          <p><strong>{{ buyProduct?.nom }}</strong> a été ajouté à vos produits.</p>
          <button class="btn-primary" (click)="goToMyProducts()">Voir mes produits</button>
        </div>

        <!-- Confirm state -->
        <div *ngIf="!buySuccess">
          <div class="modal-header">
            <div style="display:flex;align-items:center;gap:10px">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              <h3>Confirmer l'achat</h3>
            </div>
            <button class="modal-close" (click)="closeBuyModal()" [disabled]="buyLoading">×</button>
          </div>
          <div class="modal-body" *ngIf="buyProduct">
            <div class="buy-product-preview">
              <div class="buy-product-img"
                   [style.background-image]="buyProduct.imageUrl ? 'url(' + buyProduct.imageUrl + ')' : 'none'"
                   [class.no-img]="!buyProduct.imageUrl">
                <svg *ngIf="!buyProduct.imageUrl" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8"/></svg>
              </div>
              <div class="buy-product-info">
                <div class="buy-product-name">{{ buyProduct.nom }}</div>
                <div class="buy-product-code">{{ buyProduct.code }}</div>
                <div class="buy-product-stock">{{ buyProduct.stockActuel }} unité(s) disponible(s)</div>
              </div>
            </div>
            <div class="buy-price-row">
              <span>Prix total</span>
              <span class="buy-price-val">{{ buyProduct.prix | number:'1.2-2' }} TND</span>
            </div>
            <div *ngIf="buyMsg" class="buy-msg-error">{{ buyMsg }}</div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" (click)="closeBuyModal()" [disabled]="buyLoading">Annuler</button>
            <button class="btn-primary" (click)="confirmBuyProduct()" [disabled]="buyLoading">
              <svg *ngIf="!buyLoading" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              {{ buyLoading ? 'Traitement…' : "Confirmer l'achat" }}
            </button>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .catalog-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
      background: #fafafa;
      min-height: 100vh;
    }

    .catalog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .catalog-header h2 {
      font-size: 2rem;
      color: #1a1a1a;
      font-weight: 600;
      margin: 0;
    }

    .view-all-link {
      color: #666;
      text-decoration: none;
      font-size: 0.95rem;
      transition: color 0.2s;
    }

    .view-all-link:hover {
      color: #000;
    }

    /* Loading State */
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem;
    }

    .spinner {
      border: 4px solid #f3f4f6;
      border-top: 4px solid #000;
      border-radius: 50%;
      width: 50px;
      height: 50px;
      animation: spin 1s linear infinite;
      margin-bottom: 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Error State */
    .error-message {
      text-align: center;
      padding: 2rem;
      background: #fee;
      border-radius: 12px;
      color: #c53030;
    }

    .btn-retry {
      margin-top: 1rem;
      padding: 0.6rem 1.5rem;
      background: #000;
      color: white;
      border: none;
      border-radius: 50px;
      cursor: pointer;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .btn-retry:hover {
      background: #333;
    }

    /* Products Grid */
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 2rem;
    }

    /* Product Card */
    .product-card {
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      position: relative;
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    /* Badge */
    .badge-container {
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 10;
    }

    .badge {
      display: inline-block;
      padding: 0.35rem 0.75rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .badge-new {
      background: #10b981;
      color: white;
    }

    .badge-sale {
      background: #ef4444;
      color: white;
    }

    .badge-out {
      background: #6b7280;
      color: white;
    }

    /* Product Image */
    .product-image {
      width: 100%;
      height: 280px;
      overflow: hidden;
      background: #f9fafb;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .product-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .product-card:hover .product-image img {
      transform: scale(1.05);
    }

    /* Product Info */
    .product-info {
      padding: 1.5rem;
    }

    .price-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
    }

    .price {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1a1a1a;
    }

    .old-price {
      font-size: 1.1rem;
      color: #9ca3af;
      text-decoration: line-through;
    }

    .product-name {
      font-size: 1.1rem;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0 0 0.5rem 0;
      line-height: 1.4;
    }

    /* Rating */
    .rating {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }

    .stars {
      color: #fbbf24;
      font-size: 0.9rem;
      letter-spacing: 2px;
    }

    .review-count {
      font-size: 0.85rem;
      color: #6b7280;
    }

    .product-description {
      color: #6b7280;
      font-size: 0.9rem;
      line-height: 1.5;
      margin-bottom: 1.25rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Buy Button */
    .btn-buy {
      width: 100%;
      padding: 0.85rem;
      background: #1a1a1a;
      color: white;
      border: 2px solid #1a1a1a;
      border-radius: 50px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      margin-bottom: 0.75rem;
    }

    .btn-buy:hover:not(:disabled) {
      background: white;
      color: #1a1a1a;
    }

    .btn-buy:disabled {
      background: #e5e7eb;
      border-color: #e5e7eb;
      color: #9ca3af;
      cursor: not-allowed;
    }
    
    .btn-review {
      width: 100%;
      padding: 0.75rem;
      background: white;
      color: #1a1a1a;
      border: 2px solid #1a1a1a;
      border-radius: 50px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    
    .btn-review:hover {
      background: #f9fafb;
    }
    
    /* Modal Styles */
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
    }
    
    .modal-card {
      background: white;
      border-radius: 16px;
      width: 90%;
      max-width: 500px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    
    .modal-header {
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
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
      color: #6b7280;
      cursor: pointer;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      transition: all 0.2s;
    }
    
    .modal-close:hover {
      background: #f3f4f6;
      color: #111827;
    }
    
    .modal-body {
      padding: 1.5rem;
    }
    
    .modal-body h4 {
      font-size: 1.125rem;
      font-weight: 600;
      color: #111827;
      margin: 0 0 1.5rem 0;
    }
    
    .form-group {
      margin-bottom: 1.25rem;
    }
    
    .form-group label {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.5rem;
    }
    
    .form-group textarea {
      width: 100%;
      padding: 0.75rem;
      border: 1.5px solid #d1d5db;
      border-radius: 10px;
      font-size: 0.875rem;
      font-family: inherit;
      resize: vertical;
    }
    
    .form-group textarea:focus {
      outline: none;
      border-color: #1a1a1a;
    }
    
    .star-rating {
      display: flex;
      gap: 0.5rem;
    }
    
    .star-btn {
      font-size: 2rem;
      color: #d1d5db;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .star-btn:hover,
    .star-btn.active {
      color: #fbbf24;
    }
    
    .modal-footer {
      padding: 1.5rem;
      border-top: 1px solid #e5e7eb;
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      background: #f9fafb;
      border-radius: 0 0 16px 16px;
    }
    
    .btn-secondary {
      padding: 0.625rem 1.25rem;
      border: 1.5px solid #d1d5db;
      background: white;
      color: #374151;
      border-radius: 10px;
      font-weight: 600;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .btn-secondary:hover {
      background: #f9fafb;
      border-color: #9ca3af;
    }
    
    .btn-primary {
      padding: 0.625rem 1.25rem;
      border: none;
      background: #1a1a1a;
      color: white;
      border-radius: 10px;
      font-weight: 600;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .btn-primary:hover:not(:disabled) {
      background: #2a2a2a;
    }
    
    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* Buy modal */
    .buy-modal-card { max-width: 420px; }
    .buy-product-preview { display: flex; gap: 14px; align-items: center; padding: 1rem; background: #F8F8F8; border-radius: 12px; margin-bottom: 1rem; }
    .buy-product-img { width: 72px; height: 72px; border-radius: 10px; background-size: cover; background-position: center; background-color: transparent; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: #BDBDBD; }
    .buy-product-img.no-img { background-color: transparent; }
    .buy-product-info { display: flex; flex-direction: column; gap: 3px; }
    .buy-product-name { font-size: 15px; font-weight: 600; color: #111; }
    .buy-product-code { font-size: 12px; color: #888; font-family: monospace; }
    .buy-product-stock { font-size: 12px; color: #16A34A; font-weight: 500; margin-top: 2px; }
    .buy-price-row { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; background: #F0FDF4; border-radius: 10px; border: 1px solid #BBF7D0; }
    .buy-price-val { font-size: 20px; font-weight: 700; color: #111; }
    .buy-msg-error { margin-top: 0.75rem; padding: 0.6rem 1rem; background: #FEF2F2; color: #DC2626; border-radius: 8px; font-size: 13px; }
    .buy-success-state { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding: 2rem 1.5rem; text-align: center; }
    .buy-success-icon { width: 64px; height: 64px; border-radius: 50%; background: #D1FAE5; color: #059669; display: flex; align-items: center; justify-content: center; }
    .buy-success-state h3 { font-size: 18px; font-weight: 700; color: #111; }
    .buy-success-state p { font-size: 14px; color: #6B7280; }

    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .empty-state h3 {
      font-size: 1.5rem;
      color: #1a1a1a;
      margin-bottom: 0.5rem;
    }

    .empty-state p {
      color: #6b7280;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .catalog-container {
        padding: 1rem;
      }

      .catalog-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }

      .products-grid {
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 1.5rem;
      }

      .product-image {
        height: 220px;
      }
    }

    @media (max-width: 480px) {
      .products-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProductCatalogComponent implements OnInit {
  products: Product[] = [];
  loading = false;
  error = '';
  
  // Reviews
  productReviews: Map<number, ProductReview[]> = new Map();
  
  // Review modal
  showReviewModal = false;
  selectedProductForReview: Product | null = null;
  newReview = {
    rating: 0,
    comment: ''
  };

  // Buy modal
  showBuyModal = false;
  buyProduct: Product | null = null;
  buyLoading = false;
  buyMsg = '';
  buySuccess = false;

  constructor(
    private productService: ProductService,
    private reviewService: ReviewService,
    private purchaseService: PurchaseService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = '';
    
    this.productService.getAll().subscribe({
      next: (products: Product[]) => {
        this.products = products;
        this.loading = false;
        // Load reviews for each product
        products.forEach(p => this.loadProductReviews(p.id));
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement des produits: ' + (err.message || err.statusText || 'Erreur inconnue');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
  
  loadProductReviews(productId: number): void {
    this.reviewService.getProductReviews(productId).subscribe({
      next: (reviews) => {
        this.productReviews.set(productId, reviews);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(`Error loading reviews for product ${productId}:`, err);
        this.productReviews.set(productId, []);
      }
    });
  }

  openBuyModal(product: Product): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    if (!isInStock(product)) return;
    this.buyProduct = product;
    this.buyLoading = false;
    this.buyMsg = '';
    this.buySuccess = false;
    this.showBuyModal = true;
    this.cdr.detectChanges();
  }

  closeBuyModal(): void {
    this.showBuyModal = false;
    this.buyProduct = null;
    this.buyLoading = false;
    this.buyMsg = '';
    this.buySuccess = false;
    this.cdr.detectChanges();
  }

  goToMyProducts(): void {
    this.closeBuyModal();
    this.router.navigate(['/dashboard']);
  }

  confirmBuyProduct(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!this.buyProduct || !currentUser) return;

    this.buyLoading = true;
    this.buyMsg = '';
    this.cdr.detectChanges();

    this.purchaseService.createPurchase(currentUser.id, this.buyProduct.id, this.buyProduct.prix).subscribe({
      next: () => {
        this.buyLoading = false;
        this.buySuccess = true;
        this.cdr.detectChanges();
        // Reload products to update stock count
        this.loadProducts();
      },
      error: (err) => {
        this.buyLoading = false;
        this.buyMsg = '❌ ' + (err?.error?.message || err?.message || "Erreur lors de l'achat.");
        this.cdr.detectChanges();
      }
    });
  }
  
  openReviewModal(product: Product): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      alert('Vous devez être connecté pour laisser un avis');
      return;
    }
    
    this.selectedProductForReview = product;
    this.newReview = { rating: 0, comment: '' };
    this.showReviewModal = true;
  }
  
  closeReviewModal(): void {
    this.showReviewModal = false;
    this.selectedProductForReview = null;
    this.newReview = { rating: 0, comment: '' };
  }
  
  submitReview(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || !this.selectedProductForReview) return;
    
    if (!this.newReview.rating || !this.newReview.comment.trim()) {
      alert('Veuillez remplir tous les champs');
      return;
    }
    
    this.reviewService.addReview(
      currentUser.id,
      this.selectedProductForReview.id,
      this.newReview.rating,
      this.newReview.comment
    ).subscribe({
      next: (review) => {
        alert('Merci pour votre avis!');
        // Reload reviews for this product
        this.loadProductReviews(this.selectedProductForReview!.id);
        this.closeReviewModal();
      },
      error: (err) => {
        console.error('Error submitting review:', err);
        alert('Erreur lors de la soumission de l\'avis');
      }
    });
  }
  
  getStars(productId: number): string {
    const reviews = this.productReviews.get(productId) || [];
    if (reviews.length === 0) return '☆☆☆☆☆';
    
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const fullStars = Math.floor(avgRating);
    const hasHalfStar = avgRating % 1 >= 0.5;
    
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '★';
    if (hasHalfStar) stars += '★';
    while (stars.length < 5) stars += '☆';
    
    return stars;
  }
  
  getReviewCount(productId: number): number {
    const reviews = this.productReviews.get(productId) || [];
    return reviews.length;
  }

  getProductImage(product: Product): string {
    if (product.imageUrl) {
      return product.imageUrl;
    }
    
    const initial = product.nom.charAt(0).toUpperCase();
    const colors = [
      ['#667eea', '#764ba2'],
      ['#f093fb', '#f5576c'],
      ['#4facfe', '#00f2fe'],
      ['#43e97b', '#38f9d7'],
      ['#fa709a', '#fee140']
    ];
    
    const colorIndex = product.id % colors.length;
    const [color1, color2] = colors[colorIndex];
    
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200'%3E%3Cdefs%3E%3ClinearGradient id='grad' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:${color1};stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:${color2};stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='300' height='200' fill='url(%23grad)' /%3E%3Ctext x='50%25' y='50%25' font-size='80' fill='white' text-anchor='middle' dy='.3em' font-family='Arial, sans-serif' font-weight='bold'%3E${initial}%3C/text%3E%3Ctext x='50%25' y='75%25' font-size='16' fill='white' text-anchor='middle' font-family='Arial, sans-serif'%3E${product.nom}%3C/text%3E%3C/svg%3E`;
  }

  isInStock(product: Product): boolean {
    return product.stockActuel > 0;
  }
}

function isInStock(product: Product): boolean {
  return product.stockActuel > 0;
}
