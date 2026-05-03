import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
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

    .welcome-message i {
      font-size: 1.2rem;
    }

    .sub-message {
      font-size: 0.9rem;
      color: #6B7280;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 2rem;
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

    .btn-primary i {
      font-size: 0.8rem;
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
      .card-icon {
        width: 52px;
        height: 52px;
      }
      .card-icon i {
        font-size: 1.5rem;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
  }
}