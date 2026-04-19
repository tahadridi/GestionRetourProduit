import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ReturnsListComponent } from './components/returns-list/returns-list.component';
import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', canActivate: [AuthGuard], data: { roles: ['CLIENT'] }, component: DashboardComponent },
  { path: 'returns', canActivate: [AuthGuard], data: { roles: ['EMPLOYE_QUALITE'] }, component: ReturnsListComponent },
  { path: 'admin', canActivate: [AuthGuard], data: { roles: ['ADMIN'] }, component: AdminPanelComponent },
  { path: '**', redirectTo: '/login' }
];
