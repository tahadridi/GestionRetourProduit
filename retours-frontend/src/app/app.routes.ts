import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { SignupComponent } from './components/signup/signup.component';
import { DashboardComponent } from './components/Client_dashboard/dashboard';
import { ReturnsListComponent } from './components/Quality_emp_dashboard/dashboard';
import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';
import { ProductCatalogComponent } from './components/product-catalog/product-catalog.component';
import { LayoutComponent } from './components/layout/layout.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'dashboard', data: { roles: ['CLIENT'] }, component: DashboardComponent },
      { path: 'products', data: { roles: ['CLIENT', 'ADMIN'] }, component: ProductCatalogComponent },
      { path: 'returns', data: { roles: ['EMPLOYE_QUALITE'] }, component: ReturnsListComponent },
      { path: 'admin', data: { roles: ['ADMIN'] }, component: AdminPanelComponent }
    ]
  },
  { path: '**', redirectTo: '/login' }
];
