import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

import { PublicLayoutComponent } from './layouts/public-layout.component';
import { DashLayoutComponent } from './layouts/dash-layout.component';

import { LandingComponent } from './features/public/landing.component';
import { VehiclesSearchComponent } from './features/public/vehicles-search.component';
import { VehicleDetailComponent } from './features/public/vehicle-detail.component';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';

import { ClientDashboardComponent } from './features/client/client-dashboard.component';
import { MyReservationsComponent } from './features/client/my-reservations.component';

import { AgenceDashboardComponent } from './features/agence/agence-dashboard.component';
import { VehiclesListComponent } from './features/agence/vehicles-list.component';
import { VehicleFormComponent } from './features/agence/vehicle-form.component';
import { VehicleManageComponent } from './features/agence/vehicle-manage.component';
import { ReservationsManageComponent } from './features/agence/reservations-manage.component';
import { LeasingComponent } from './features/agence/leasing.component';
import { MaintenanceGlobaleComponent } from './features/agence/maintenance-globale.component';
import { DocumentsGlobauxComponent } from './features/agence/documents-globaux.component';
import { RevenusComponent } from './features/agence/revenus.component';
import { AbonnementComponent } from './features/agence/abonnement.component';

import { AdminDashboardComponent } from './features/admin/admin-dashboard.component';
import { AgencesComponent } from './features/admin/agences.component';
import { UtilisateursComponent } from './features/admin/utilisateurs.component';
import { PlansComponent } from './features/admin/plans.component';

import { NotificationsComponent } from './shared/notifications.component';
import { MessagesComponent } from './shared/messages.component';
import { ProfilComponent } from './shared/profil.component';

export const routes: Routes = [
  // ================= PARTIE PUBLIQUE =================
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      { path: '', component: LandingComponent },
      { path: 'vehicules', component: VehiclesSearchComponent },
      { path: 'vehicules/:id', component: VehicleDetailComponent },
      { path: 'auth/login', component: LoginComponent },
      { path: 'auth/register', component: RegisterComponent },
    ]
  },

  // ================= ESPACE CLIENT =================
  {
    path: 'client',
    component: DashLayoutComponent,
    canActivate: [authGuard, roleGuard('client')],
    children: [
      { path: '', component: ClientDashboardComponent },
      { path: 'reservations', component: MyReservationsComponent },
      { path: 'notifications', component: NotificationsComponent },
      { path: 'messages/:userId', component: MessagesComponent },
      { path: 'profil', component: ProfilComponent },
    ]
  },

  // ================= ESPACE AGENCE =================
  {
    path: 'agence',
    component: DashLayoutComponent,
    canActivate: [authGuard, roleGuard('agency')],
    children: [
      { path: '', component: AgenceDashboardComponent },
      { path: 'vehicules', component: VehiclesListComponent },
      { path: 'vehicules/add', component: VehicleFormComponent },
      { path: 'vehicules/edit/:id', component: VehicleFormComponent },
      { path: 'vehicules/:id/gestion', component: VehicleManageComponent },
      { path: 'reservations', component: ReservationsManageComponent },
      { path: 'maintenance', component: MaintenanceGlobaleComponent },
      { path: 'documents', component: DocumentsGlobauxComponent },
      { path: 'leasing', component: LeasingComponent },
      { path: 'revenus', component: RevenusComponent },
      { path: 'abonnement', component: AbonnementComponent },
      { path: 'notifications', component: NotificationsComponent },
      { path: 'messages/:userId', component: MessagesComponent },
      { path: 'profil', component: ProfilComponent },
    ]
  },

  // ================= ADMINISTRATION =================
  {
    path: 'admin',
    component: DashLayoutComponent,
    canActivate: [authGuard, roleGuard('superadmin')],
    children: [
      { path: '', component: AdminDashboardComponent },
      { path: 'agences', component: AgencesComponent },
      { path: 'utilisateurs', component: UtilisateursComponent },
      { path: 'plans', component: PlansComponent },
      { path: 'notifications', component: NotificationsComponent },
      { path: 'profil', component: ProfilComponent },
    ]
  },

  // Wildcard TOUJOURS en dernier
  { path: '**', redirectTo: '' }
];
