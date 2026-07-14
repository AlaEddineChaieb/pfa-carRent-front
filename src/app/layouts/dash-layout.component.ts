import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { AuthService, NotificationService, VehicleService } from '../core/services/api.services';
import { SocketService } from '../core/services/socket.service';

interface MenuItem { icon: string; label: string; route: string; }

// ================= LAYOUT ESPACE CONNECTÉ (client / agence / admin) =================
@Component({
  selector: 'app-dash-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, RouterLinkActive],
  template: `
  <div class="dash">
    <aside class="sidebar" [class.open]="sidebarOpen">
      <a routerLink="/" class="logo"><span class="logo-icon"><i class="fas fa-car"></i></span> Car<span>Rent</span></a>
      <p class="role-tag">{{ roleLabel }}</p>
      <nav>
        <a *ngFor="let item of menu" [routerLink]="item.route" routerLinkActive="active"
           [routerLinkActiveOptions]="{exact: item.route === base}" (click)="sidebarOpen=false">
          <i class="fas" [ngClass]="item.icon"></i> {{ item.label }}
          <span class="notif-dot" *ngIf="item.route.endsWith('/notifications') && unread > 0">{{ unread }}</span>
        </a>
      </nav>
      <button class="btn btn-ghost btn-sm logout" (click)="logout()"><i class="fas fa-sign-out-alt"></i> Déconnexion</button>
    </aside>

    <div class="main">
      <header class="topbar">
        <button class="burger" (click)="sidebarOpen=!sidebarOpen"><i class="fas fa-bars"></i></button>
        <a class="who" [routerLink]="base + '/profil'" style="color:inherit">
          <img [src]="avatar" alt="avatar">
          <div>
            <strong>{{ displayName }}</strong>
            <small>{{ auth.user?.email }}</small>
          </div>
        </a>
      </header>
      <router-outlet></router-outlet>
    </div>
  </div>
  `,
  styles: [`
    .dash { display:flex; min-height:100vh; }
    .sidebar { width:240px; background:var(--bg); border-right:1px solid var(--border); padding:1.4rem 1rem; display:flex; flex-direction:column; gap:.4rem; position:sticky; top:0; height:100vh; }
    .logo { font-size:1.15rem; font-weight:800; color:#fff; display:flex; align-items:center; gap:.5rem; margin-bottom:.2rem; }
    .logo span:not(.logo-icon) { color:var(--gold); }
    .logo-icon { width:30px; height:30px; background:var(--gold); color:#000; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:.75rem; }
    .role-tag { color:var(--muted); font-size:.72rem; text-transform:uppercase; letter-spacing:.08em; margin-bottom:1rem; padding-left:.2rem; }
    nav { display:flex; flex-direction:column; gap:.25rem; flex:1; }
    nav a { display:flex; align-items:center; gap:.7rem; color:var(--muted); padding:.65rem .8rem; border-radius:.6rem; font-size:.88rem; font-weight:500; position:relative; }
    nav a i { width:18px; text-align:center; }
    nav a:hover { color:var(--text); background:rgba(212,175,55,.06); }
    nav a.active { color:var(--gold); background:rgba(212,175,55,.12); }
    .notif-dot { margin-left:auto; background:var(--gold); color:#000; font-size:.68rem; font-weight:700; border-radius:2rem; padding:.05rem .45rem; }
    .logout { margin-top:auto; justify-content:center; }
    .main { flex:1; min-width:0; }
    .topbar { display:flex; align-items:center; justify-content:space-between; padding:.8rem 2rem; border-bottom:1px solid var(--border); background:var(--bg-dark); position:sticky; top:0; z-index:40; }
    .burger { display:none; background:none; border:none; color:var(--text); font-size:1.1rem; cursor:pointer; }
    .who { display:flex; align-items:center; gap:.7rem; margin-left:auto; }
    .who img { width:38px; height:38px; border-radius:50%; object-fit:cover; border:2px solid var(--gold); }
    .who small { display:block; color:var(--muted); font-size:.72rem; }
    @media (max-width: 860px) {
      .sidebar { position:fixed; z-index:70; left:-260px; transition:.25s; }
      .sidebar.open { left:0; }
      .burger { display:block; }
    }
  `]
})
export class DashLayoutComponent implements OnInit {
  auth = inject(AuthService);
  private router = inject(Router);
  private notifs = inject(NotificationService);
  private socket = inject(SocketService);
  private vehicles = inject(VehicleService);

  sidebarOpen = false;
  unread = 0;
  menu: MenuItem[] = [];
  base = '';
  roleLabel = '';

  ngOnInit() {
    const role = this.auth.user?.role;
    this.socket.connect();

    if (role === 'agency') {
      this.base = '/agence'; this.roleLabel = 'Espace agence';
      this.menu = [
        { icon: 'fa-tachometer-alt', label: 'Dashboard', route: '/agence' },
        { icon: 'fa-car', label: 'Véhicules', route: '/agence/vehicules' },
        { icon: 'fa-calendar-alt', label: 'Réservations', route: '/agence/reservations' },
        { icon: 'fa-wrench', label: 'Maintenance', route: '/agence/maintenance' },
        { icon: 'fa-file-alt', label: 'Documents', route: '/agence/documents' },
        { icon: 'fa-file-signature', label: 'Leasing', route: '/agence/leasing' },
        { icon: 'fa-chart-line', label: 'Revenus', route: '/agence/revenus' },
        { icon: 'fa-crown', label: 'Abonnement', route: '/agence/abonnement' },
        { icon: 'fa-bell', label: 'Notifications', route: '/agence/notifications' },
        { icon: 'fa-user-circle', label: 'Mon profil', route: '/agence/profil' },
      ];
    } else if (role === 'superadmin' || role === 'admin') {
      this.base = '/admin'; this.roleLabel = 'Administration';
      this.menu = [
        { icon: 'fa-tachometer-alt', label: 'Dashboard', route: '/admin' },
        { icon: 'fa-building', label: 'Agences en attente', route: '/admin/agences' },
        { icon: 'fa-users', label: 'Utilisateurs', route: '/admin/utilisateurs' },
        { icon: 'fa-crown', label: "Plans d'abonnement", route: '/admin/plans' },
        { icon: 'fa-bell', label: 'Notifications', route: '/admin/notifications' },
        { icon: 'fa-user-circle', label: 'Mon profil', route: '/admin/profil' },
      ];
    } else {
      this.base = '/client'; this.roleLabel = 'Espace client';
      this.menu = [
        { icon: 'fa-tachometer-alt', label: 'Dashboard', route: '/client' },
        { icon: 'fa-search', label: 'Trouver un véhicule', route: '/vehicules' },
        { icon: 'fa-calendar-alt', label: 'Mes réservations', route: '/client/reservations' },
        { icon: 'fa-bell', label: 'Notifications', route: '/client/notifications' },
        { icon: 'fa-user-circle', label: 'Mon profil', route: '/client/profil' },
      ];
    }

    this.refreshUnread();
    this.socket.event$.subscribe(() => this.refreshUnread());
  }

  refreshUnread() {
    this.notifs.list().subscribe({
      next: (list) => (this.unread = list.filter((n) => !n.isRead).length),
      error: () => {}
    });
  }

  get displayName() {
    const u = this.auth.user;
    return u?.agencyName || `${u?.firstName || ''} ${u?.lastName || ''}`.trim() || 'Admin';
  }
  get avatar() {
    const u = this.auth.user;
    return this.vehicles.photo(u?.logo || u?.profileImage);
  }

  logout() {
    this.socket.disconnect();
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
