import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/api.services';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, RouterLinkActive],
  template: `
  <nav class="pnav">
    <a routerLink="/" class="logo"><span class="logo-icon"><i class="fas fa-car"></i></span> Car<span>Rent</span></a>
    <ul class="pnav-links">
      <li><a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{exact:true}">Accueil</a></li>
      <li><a routerLink="/vehicules" routerLinkActive="on">Véhicules</a></li>
    </ul>
    <div class="pnav-auth">
      <ng-container *ngIf="!auth.isLoggedIn">
        <a routerLink="/auth/login" class="btn btn-ghost btn-sm">Connexion</a>
        <a routerLink="/auth/register" class="btn btn-gold btn-sm">Inscription</a>
      </ng-container>
      <ng-container *ngIf="auth.isLoggedIn">
        <a [routerLink]="auth.homeFor(auth.user?.role)" class="btn btn-gold btn-sm">
          <i class="fas fa-user-circle"></i> Mon espace
        </a>
        <button class="btn btn-ghost btn-sm" (click)="logout()"><i class="fas fa-sign-out-alt"></i></button>
      </ng-container>
    </div>
  </nav>

  <router-outlet></router-outlet>

  <footer class="pfooter">
    <div>
      <a routerLink="/" class="logo"><span class="logo-icon"><i class="fas fa-car"></i></span> Car<span>Rent</span></a>
      <p>Location de voitures multi-agences en Tunisie.</p>
    </div>
    <div>
      <h4>Navigation</h4>
      <a routerLink="/vehicules">Véhicules</a>
      <a routerLink="/auth/login">Connexion</a>
      <a routerLink="/auth/register">Inscription client</a>
      <a routerLink="/auth/register" [queryParams]="{type:'agence'}">Devenir partenaire</a>
    </div>
    <div>
      <h4>Contact</h4>
      <p><i class="fas fa-envelope"></i> contact&#64;rentcar.tn</p>
      <p><i class="fas fa-phone"></i> +216 00 000 000</p>
    </div>
  </footer>
  `,
  styles: [`
    .pnav { display:flex; align-items:center; justify-content:space-between; padding:.9rem 2rem; background:rgba(11,17,32,.92); position:sticky; top:0; z-index:50; border-bottom:1px solid var(--border); backdrop-filter: blur(8px); }
    .logo { font-size:1.25rem; font-weight:800; color:#fff; display:flex; align-items:center; gap:.55rem; }
    .logo span:not(.logo-icon) { color:var(--gold); }
    .logo-icon { width:34px; height:34px; background:var(--gold); color:#000; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:.85rem; }
    .pnav-links { display:flex; list-style:none; gap:1.6rem; }
    .pnav-links a { color:var(--text); font-weight:500; font-size:.92rem; }
    .pnav-links a.on, .pnav-links a:hover { color:var(--gold); }
    .pnav-auth { display:flex; gap:.6rem; align-items:center; }
    .pfooter { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:2rem; padding:2.5rem 2rem; background:var(--bg); border-top:1px solid var(--border); margin-top:3rem; }
    .pfooter h4 { color:var(--gold); margin-bottom:.8rem; font-size:.95rem; }
    .pfooter a, .pfooter p { display:block; color:var(--muted); font-size:.85rem; margin-bottom:.45rem; }
    .pfooter a:hover { color:var(--gold); }
    .pfooter i { color:var(--gold); margin-right:.4rem; }
    @media (max-width: 640px) { .pnav-links { display:none; } }
  `]
})
export class PublicLayoutComponent {
  auth = inject(AuthService);
  private router = inject(Router);
  logout() { this.auth.logout(); this.router.navigate(['/']); }
}
