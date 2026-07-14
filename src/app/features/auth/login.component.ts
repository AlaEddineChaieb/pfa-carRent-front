import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/api.services';
import { SocketService } from '../../core/services/socket.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
  <div class="auth-wrap">
    <div class="card auth-card">
      <h1><i class="fas fa-sign-in-alt"></i> Connexion</h1>
      <p class="sub">Heureux de vous revoir !</p>

      <div class="alert error" *ngIf="error"><i class="fas fa-exclamation-triangle"></i> {{ error }}</div>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-group">
          <label>Email</label>
          <input type="email" formControlName="email" placeholder="vous@email.com">
          <small class="err" *ngIf="form.get('email')?.touched && form.get('email')?.invalid">Email valide requis</small>
        </div>
        <div class="form-group" style="margin-top:.9rem">
          <label>Mot de passe</label>
          <input [type]="show ? 'text' : 'password'" formControlName="password" placeholder="••••••••">
          <small class="err" *ngIf="form.get('password')?.touched && form.get('password')?.invalid">Mot de passe requis</small>
        </div>
        <label class="showpw"><input type="checkbox" (change)="show = !show"> Afficher le mot de passe</label>
        <button type="submit" class="btn btn-gold" style="width:100%;justify-content:center;margin-top:1.1rem" [disabled]="loading">
          <i class="fas" [ngClass]="loading ? 'fa-spinner fa-spin' : 'fa-arrow-right'"></i>
          {{ loading ? 'Connexion...' : 'Se connecter' }}
        </button>
      </form>
      <p class="foot">Pas encore de compte ? <a routerLink="/auth/register">Inscrivez-vous</a></p>
    </div>
  </div>
  `,
  styles: [`
    .auth-wrap { min-height:calc(100vh - 140px); display:flex; align-items:center; justify-content:center; padding:2rem;
      background: linear-gradient(rgba(11,17,32,.9), rgba(11,17,32,.96)), url('https://images.unsplash.com/photo-1493238792000-8113da705763?w=1600&auto=format') center/cover; }
    .auth-card { width:100%; max-width:420px; }
    h1 { font-size:1.4rem; } h1 i { color:var(--gold); margin-right:.5rem; }
    .sub { color:var(--muted); font-size:.85rem; margin:.4rem 0 1.4rem; }
    .showpw { display:flex; align-items:center; gap:.45rem; font-size:.78rem; color:var(--muted); margin-top:.7rem; cursor:pointer; }
    .foot { text-align:center; font-size:.83rem; color:var(--muted); margin-top:1.2rem; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private socket = inject(SocketService);

  loading = false; error = ''; show = false;
  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    this.auth.login(this.form.value as any).subscribe({
      next: (res) => {
        this.auth.saveSession(res.token, res.user);
        this.socket.connect();
        // Redirection par rôle (ou vers la page demandée avant login)
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        this.router.navigateByUrl(redirect || this.auth.homeFor(res.user.role));
      },
      error: (err) => {
        this.error = err.status === 0 ? 'Serveur injoignable — vérifiez que le backend est démarré.' : (err.error?.message || 'Email ou mot de passe incorrect');
        this.loading = false;
      }
    });
  }
}
