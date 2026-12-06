import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {

    const authService: AuthService = inject(AuthService);
    const router = inject(Router);

    return authService.isLoggedIn() && authService.esAdmin()
        ? true
        : router.createUrlTree(['/inicio']);
};