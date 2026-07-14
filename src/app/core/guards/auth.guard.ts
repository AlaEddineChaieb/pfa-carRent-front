import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (localStorage.getItem('token')) return true;
  router.navigate(['/auth/login']);
  return false;
};

// Guard par rôle : roleGuard('agency'), roleGuard('admin')...
export const roleGuard = (role: string): CanActivateFn => () => {
  const router = inject(Router);
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user && user.role === role) return true;
  } catch {}
  router.navigate(['/auth/login']);
  return false;
};
