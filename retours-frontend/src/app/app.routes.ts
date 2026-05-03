import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { SignupComponent } from './components/signup/signup.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ReturnsListComponent } from './components/returns-list/returns-list.component';
import { AdminPanelComponent } from './components/admin-panel/admin-panel.component';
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
      { path: 'returns', data: { roles: ['EMPLOYE_QUALITE'] }, component: ReturnsListComponent },
      { path: 'admin', data: { roles: ['ADMIN'] }, component: AdminPanelComponent }
    ]
  },
  { path: '**', redirectTo: '/login' }
];
