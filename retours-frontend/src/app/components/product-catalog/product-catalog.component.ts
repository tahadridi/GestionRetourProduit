import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models';

@Component({
  selector: 'app-product-catalog',
  standalone: true,
  imports: [CommonModule, RouterModule],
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
              <span class="price">\${{ product.prix | number:'1.2-2' }}</span>
              <span class="old-price" *ngIf="product.stockActuel <= 5 && product.stockActuel > 0">
                \${{ (product.prix * 1.2) | number:'1.2-2' }}
              </span>
            </div>

            <!-- Product Name -->
            <h3 class="product-name">{{ product.nom }}</h3>

            <!-- Rating -->
            <div class="rating">
              <span class="stars">★★★★★</span>
              <span class="review-count">({{ getRandomReviews() }})</span>
            </div>

            <!-- Description -->
            <p class="product-description">{{ product.description }}</p>

            <!-- Buy Button -->
            <button 
              (click)="buyProduct(product)" 
              class="btn-buy"
              [disabled]="!isInStock(product)">
              {{ isInStock(product) ? 'Acheter maintenant' : 'Indisponible' }}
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

  constructor(
    private productService: ProductService,
    private cdr: ChangeDetectorRef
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
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement des produits: ' + (err.message || err.statusText || 'Erreur inconnue');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  buyProduct(product: Product): void {
    alert(`Achat de ${product.nom} - ${product.prix}€`);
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

  getRandomReviews(): number {
    return Math.floor(Math.random() * 50) + 10;
  }

  isInStock(product: Product): boolean {
    return product.stockActuel > 0;
  }
}
