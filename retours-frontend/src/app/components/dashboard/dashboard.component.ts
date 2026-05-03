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

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, HttpClientModule],
  template: `
    <div class="dashboard-container">
      <div class="content-area">
        <div class="welcome-section">
          <h2>Tableau de Bord</h2>
          <p *ngIf="currentUser" class="welcome-message">
            <i class="fas fa-hand-wave"></i> Bon retour, {{ currentUser.nom }}
          </p>
          <p class="sub-message">Gérez vos activités et suivez vos demandes</p>
        </div>

        <div class="dashboard-grid">
          <div class="card">
            <div class="card-icon">
              <i class="fas fa-exchange-alt"></i>
            </div>
            <h3>Mes Retours</h3>
            <p>Consultez et gérez toutes vos demandes de retour de produits</p>
            <button class="btn-primary" routerLink="/returns">
              <i class="fas fa-arrow-right"></i> Voir les Retours
            </button>
          </div>

          <div class="card">
            <div class="card-icon">
              <i class="fas fa-bell"></i>
            </div>
            <h3>Notifications</h3>
            <p>Restez informé des mises à jour et alertes importantes</p>
            <button class="btn-primary" routerLink="/notifications">
              <i class="fas fa-arrow-right"></i> Voir Notifications
            </button>
          </div>

          <div class="card">
            <div class="card-icon">
              <i class="fas fa-user-circle"></i>
            </div>
            <h3>Mon Compte</h3>
            <p>Mettez à jour vos informations personnelles et préférences</p>
            <button class="btn-primary" routerLink="/profile">
              <i class="fas fa-arrow-right"></i> Gérer le Profil
            </button>
          </div>

          <div class="card">
            <div class="card-icon">
              <i class="fas fa-plus"></i>
            </div>
            <h3>Créer un Retour</h3>
            <p>Scannez ou entrez l'ID produit, ajoutez la preuve photo et créez la demande</p>
            <button class="btn-primary" (click)="openReturnForm()">
              <i class="fas fa-arrow-right"></i> Créer un Retour
            </button>
          </div>

          <div class="card">
            <div class="card-icon">
              <i class="fas fa-shopping-cart"></i>
            </div>
            <h3>Acheter un Produit</h3>
            <p>Créez une commande et enregistrez l'achat avec une date d'ordre</p>
            <button class="btn-primary" (click)="openPurchaseForm()">
              <i class="fas fa-arrow-right"></i> Ouvrir l'achat
            </button>
          </div>
        </div>

        <div *ngIf="showPurchaseForm" class="form-card card">
          <div class="form-header">
            <h3>Créer une Commande</h3>
            <button class="close-btn" (click)="closePurchaseForm()">×</button>
          </div>

          <div class="form-row">
            <label>Order ID</label>
            <div class="input-group">
              <i class="fas fa-hashtag input-icon"></i>
              <input [(ngModel)]="purchaseOrderId" placeholder="Auto si vide" />
            </div>
          </div>

          <div class="form-row">
            <label>Produit</label>
            <div class="input-group">
              <i class="fas fa-barcode input-icon"></i>
              <input [(ngModel)]="purchaseProductCode" placeholder="Code produit" />
            </div>
          </div>

          <div class="form-row">
            <label>Quantité</label>
            <div class="input-group">
              <i class="fas fa-cubes input-icon"></i>
              <input type="number" [(ngModel)]="purchaseQuantity" min="1" />
            </div>
          </div>

          <div class="form-row">
            <label>Date de commande</label>
            <div class="input-group">
              <i class="fas fa-calendar input-icon"></i>
              <input type="datetime-local" [(ngModel)]="purchaseDate" />
            </div>
          </div>

          <div class="form-actions">
            <button class="btn-primary" (click)="submitPurchase()">
              <i class="fas fa-check"></i> Enregistrer l'achat
            </button>
            <button class="btn-cancel" (click)="closePurchaseForm()">
              <i class="fas fa-times"></i> Annuler
            </button>
          </div>

          <div *ngIf="purchaseMessage" class="info-message">
            <i class="fas fa-info-circle"></i> {{ purchaseMessage }}
          </div>
        </div>

        <!-- Formulaire de création de retour (élégant) -->
        <div *ngIf="showForm" class="form-card card">
          <div class="form-header">
            <h3>Créer un Retour Produit</h3>
            <button class="close-btn" (click)="closeForm()">×</button>
          </div>

          <div class="form-row">
            <label>Code Produit</label>
            <div class="input-group">
              <i class="fas fa-barcode input-icon"></i>
              <input [(ngModel)]="productCode" placeholder="Ex: PR-1001" (blur)="lookupProduct()" />
            </div>
            <button class="btn-secondary" (click)="lookupProduct()">Vérifier</button>
          </div>

          <div class="form-row switch-row">
            <label>Client</label>
            <label class="switch">
              <input type="checkbox" [(ngModel)]="useAlternateClient" />
              <span class="slider"></span>
            </label>
            <span class="switch-text">Saisir un autre client</span>
          </div>

          <div *ngIf="!useAlternateClient && currentUser" class="product-info">
            <i class="fas fa-user-check"></i>
            <strong>Client actif</strong> — {{ currentUser.nom }} (ID {{ currentUser.id }})
          </div>

          <div *ngIf="useAlternateClient" class="form-row">
            <label>Email client</label>
            <div class="input-group">
              <i class="fas fa-envelope input-icon"></i>
              <input [(ngModel)]="clientEmail" placeholder="client@exemple.com" />
            </div>
          </div>

          <div *ngIf="useAlternateClient" class="form-row">
            <label>Date de commande</label>
            <div class="input-group">
              <i class="fas fa-calendar input-icon"></i>
              <input type="datetime-local" [(ngModel)]="orderDate" />
            </div>
          </div>

          <div *ngIf="foundProduct" class="product-info">
            <i class="fas fa-check-circle"></i>
            <strong>{{ foundProduct.nom }}</strong> — Code: {{ foundProduct.code }}
          </div>

          <div *ngIf="message && !foundProduct" class="error-message">
            <i class="fas fa-exclamation-circle"></i> {{ message }}
          </div>

          <div class="form-row">
            <label>ID Client</label>
            <div class="input-group">
              <i class="fas fa-user input-icon"></i>
              <input [(ngModel)]="clientId" placeholder="Entrez l'ID client" />
            </div>
          </div>

          <div class="form-row">
            <label>Raison / Description</label>
            <div class="input-group">
              <i class="fas fa-pen input-icon"></i>
              <textarea [(ngModel)]="raison" rows="3" placeholder="Décrivez le motif du retour..."></textarea>
            </div>
          </div>

          <div class="form-row">
            <label>Photo (preuve)</label>
            <div class="file-upload-wrapper">
              <i class="fas fa-camera"></i>
              <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" />
            </div>
          </div>

          <div class="form-actions">
            <button class="btn-primary" (click)="submitReturn()">
              <i class="fas fa-check"></i> Soumettre
            </button>
            <button class="btn-cancel" (click)="closeForm()">
              <i class="fas fa-times"></i> Annuler
            </button>
          </div>

          <div *ngIf="message && foundProduct" class="info-message">
            <i class="fas fa-info-circle"></i> {{ message }}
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

    .dashboard-container {
      min-height: 100vh;
    }

    .content-area {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .welcome-section {
      margin-bottom: 2.5rem;
    }

    .welcome-section h2 {
      font-size: 2rem;
      font-weight: 700;
      color: #1F2937;
      letter-spacing: -0.3px;
      margin-bottom: 0.5rem;
    }

    .welcome-message {
      font-size: 1.1rem;
      font-weight: 500;
      color: #2563EB;
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 0.25rem;
    }

    .sub-message {
      font-size: 0.9rem;
      color: #6B7280;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .card {
      background: #FFFFFF;
      border-radius: 1.5rem;
      padding: 2rem;
      border: 1px solid #F3F4F6;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
      transition: all 0.3s ease;
      text-align: center;
    }

    .card:hover {
      transform: translateY(-6px);
      box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.1);
      border-color: #E5E7EB;
    }

    .card-icon {
      width: 64px;
      height: 64px;
      background: linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%);
      border-radius: 1.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.25rem auto;
    }

    .card-icon i {
      font-size: 2rem;
      color: #2563EB;
    }

    .card h3 {
      font-size: 1.35rem;
      font-weight: 600;
      color: #1F2937;
      margin-bottom: 0.75rem;
    }

    .card p {
      font-size: 0.9rem;
      color: #6B7280;
      line-height: 1.5;
      margin-bottom: 1.5rem;
    }

    /* Boutons principaux */
    .btn-primary {
      background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%);
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 40px;
      font-weight: 600;
      font-family: 'Inter', sans-serif;
      font-size: 0.85rem;
      color: white;
      cursor: pointer;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 8px 18px rgba(37, 99, 235, 0.12);
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 22px rgba(37, 99, 235, 0.2);
      background: linear-gradient(135deg, #1D4ED8 0%, #1E3A8A 100%);
    }

    .btn-secondary {
      background: #F3F4F6;
      border: 1px solid #E5E7EB;
      padding: 0.6rem 1.2rem;
      border-radius: 40px;
      font-weight: 500;
      font-size: 0.8rem;
      color: #1F2937;
      cursor: pointer;
      transition: all 0.2s;
      margin-left: 0.5rem;
    }

    .btn-secondary:hover {
      background: #E5E7EB;
    }

    .btn-cancel {
      background: #F3F4F6;
      border: 1px solid #E5E7EB;
      padding: 0.7rem 1.5rem;
      border-radius: 40px;
      font-weight: 500;
      font-size: 0.85rem;
      color: #4B5563;
      cursor: pointer;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .btn-cancel:hover {
      background: #E5E7EB;
      color: #1F2937;
    }

    /* Formulaire élégant */
    .form-card {
      text-align: left;
      margin-top: 1.5rem;
      position: relative;
    }

    .form-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      border-bottom: 1px solid #F3F4F6;
      padding-bottom: 0.75rem;
    }

    .form-header h3 {
      margin: 0;
      font-size: 1.25rem;
      color: #1F2937;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.8rem;
      cursor: pointer;
      color: #9CA3AF;
      transition: color 0.2s;
      line-height: 1;
    }

    .close-btn:hover {
      color: #EF4444;
    }

    .form-row {
      margin-bottom: 1.2rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;
    }

    .form-row label {
      width: 130px;
      font-weight: 600;
      font-size: 0.85rem;
      color: #1F2937;
    }

    .input-group {
      flex: 1;
      position: relative;
      min-width: 200px;
    }

    .input-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: #9CA3AF;
      font-size: 0.9rem;
      pointer-events: none;
    }

    .input-group input,
    .input-group textarea {
      width: 100%;
      padding: 0.7rem 0.8rem 0.7rem 2.2rem;
      border: 1.5px solid #E2E8F0;
      border-radius: 14px;
      font-family: 'Inter', sans-serif;
      font-size: 0.9rem;
      transition: all 0.2s;
      outline: none;
    }

    .input-group input:focus,
    .input-group textarea:focus {
      border-color: #3B6EFF;
      box-shadow: 0 0 0 3px rgba(59, 110, 255, 0.1);
    }

    .product-info {
      background: #ECFDF5;
      border-left: 4px solid #10B981;
      padding: 0.6rem 1rem;
      border-radius: 12px;
      margin: 0.5rem 0 1rem 0;
      font-size: 0.85rem;
      color: #065F46;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .error-message {
      background: #FEF2F2;
      border-left: 4px solid #EF4444;
      padding: 0.6rem 1rem;
      border-radius: 12px;
      margin: 0.5rem 0;
      font-size: 0.8rem;
      color: #B91C1C;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .info-message {
      background: #EFF6FF;
      border-left: 4px solid #2563EB;
      padding: 0.6rem 1rem;
      border-radius: 12px;
      margin-top: 1rem;
      font-size: 0.8rem;
      color: #1E3A8A;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .file-upload-wrapper {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      background: #F9FAFB;
      padding: 0.5rem 1rem;
      border-radius: 40px;
      border: 1px solid #E5E7EB;
      cursor: pointer;
      transition: all 0.2s;
    }

    .file-upload-wrapper:hover {
      background: #F3F4F6;
    }

    .file-upload-wrapper i {
      color: #2563EB;
      font-size: 1rem;
    }

    .file-upload-wrapper input {
      flex: 1;
      font-size: 0.8rem;
      border: none;
      background: transparent;
      padding: 0.2rem 0;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 1.5rem;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .content-area {
        padding: 1.5rem;
      }
      .welcome-section h2 {
        font-size: 1.5rem;
      }
      .dashboard-grid {
        gap: 1.25rem;
      }
      .card {
        padding: 1.5rem;
      }
      .form-row {
        flex-direction: column;
        align-items: stretch;
      }
      .form-row label {
        width: auto;
        margin-bottom: 0.2rem;
      }
      .btn-secondary {
        margin-left: 0;
        margin-top: 0.5rem;
      }
      .form-actions {
        flex-direction: column-reverse;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  showForm = false;
  showPurchaseForm = false;
  productCode = '';
  foundProduct: ProductDTO | null = null;
  orderId = '';
  clientId = '';
  clientEmail = '';
  orderDate = '';
  useAlternateClient = false;
  raison = '';
  selectedFile: File | null = null;
  message = '';
  purchaseOrderId = '';
  purchaseProductCode = '';
  purchaseQuantity = 1;
  purchaseDate = '';
  purchaseMessage = '';

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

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
    this.syncDefaultClient();
  }

  openReturnForm() {
    this.showForm = true;
    this.message = '';
    this.foundProduct = null;
    this.syncDefaultClient();
  }

  closeForm() {
    this.showForm = false;
    this.resetForm();
  }

  openPurchaseForm() {
    this.showPurchaseForm = true;
    this.purchaseMessage = '';
    this.purchaseOrderId = this.purchaseOrderId || `ORD-${Date.now()}`;
    this.purchaseDate = new Date().toISOString().slice(0, 16);
  }

  closePurchaseForm() {
    this.showPurchaseForm = false;
  }

  lookupProduct() {
    if (!this.productCode) {
      this.message = 'Entrez un ID produit.';
      return;
    }
    this.productService.getByCode(this.productCode).subscribe({
      next: (p: ProductDTO) => {
        this.foundProduct = p;
        this.message = '';
      },
      error: () => {
        this.foundProduct = null;
        this.message = 'Produit non trouvé.';
      }
    });
  }

  onFileSelected(event: any) {
    const f = event.target.files && event.target.files[0];
    if (f) this.selectedFile = f;
  }

  submitReturn() {
    if (!this.foundProduct) {
      this.message = 'Vérifiez d’abord le produit.';
      return;
    }

    const doCreate = (clientId: number, imageUrl?: string) => {
      const payload: any = {
        produit: { id: this.foundProduct!.id },
        client: { id: clientId },
        raison: this.raison || '',
        orderDate: this.orderDate || undefined,
        clientEmail: this.useAlternateClient ? this.clientEmail : undefined
      };
      if (imageUrl) payload.imageRetourUrl = imageUrl;

      this.returnsService.create(payload).subscribe({
        next: () => {
          this.message = '✅ Retour créé avec succès.';
          this.resetForm();
          setTimeout(() => this.closeForm(), 2000);
        },
        error: e => {
          this.message = '❌ Erreur lors de la création du retour.';
          console.error(e);
        }
      });
    };

    const submitWithClient = (clientId: number) => {
      if (this.selectedFile) {
        this.uploadService.upload(this.selectedFile).subscribe({
          next: res => {
            doCreate(clientId, res.url || ('/api/uploads/files/' + res.filename));
          },
          error: e => {
            this.message = 'Erreur lors de l’upload de la photo.';
            console.error(e);
          }
        });
      } else {
        doCreate(clientId);
      }
    };

    if (!this.useAlternateClient) {
      if (!this.currentUser?.id) {
        this.message = 'Impossible de détecter le client actif.';
        return;
      }
      submitWithClient(this.currentUser.id);
      return;
    }

    if (!this.clientEmail) {
      this.message = 'Entrez l’email du client.';
      return;
    }

    this.userService.getByEmail(this.clientEmail).subscribe({
      next: user => submitWithClient(user.id),
      error: () => {
        this.message = 'Client introuvable pour cet email.';
      }
    });
  }

  submitPurchase() {
    if (!this.purchaseProductCode) {
      this.purchaseMessage = 'Entrez un code produit.';
      return;
    }

    const clientId = this.currentUser?.id;
    if (!clientId) {
      this.purchaseMessage = 'Impossible de détecter le client actif.';
      return;
    }

    const payload = {
      orderId: this.purchaseOrderId || `ORD-${Date.now()}`,
      clientId,
      orderDate: this.purchaseDate ? new Date(this.purchaseDate).toISOString() : undefined,
      items: [{ productCode: this.purchaseProductCode, quantity: Number(this.purchaseQuantity || 1) }]
    };

    this.saleOrderService.create(payload).subscribe({
      next: () => {
        this.purchaseMessage = 'Commande enregistrée.';
        this.closePurchaseForm();
      },
      error: e => {
        this.purchaseMessage = 'Erreur lors de la commande.';
        console.error(e);
      }
    });
  }

  resetForm() {
    this.productCode = '';
    this.foundProduct = null;
    this.orderId = '';
    this.syncDefaultClient();
    this.raison = '';
    this.selectedFile = null;
    this.useAlternateClient = false;
    this.clientEmail = '';
    this.orderDate = '';
    if (this.fileInput) this.fileInput.nativeElement.value = '';
  }

  private syncDefaultClient() {
    this.clientId = this.currentUser?.id ? String(this.currentUser.id) : '';
  }
}