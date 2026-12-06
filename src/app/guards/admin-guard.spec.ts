
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { adminGuard } from './admin-guard';
import { AuthService } from '../services/auth.service';

describe('adminGuard', () => {
  let authService: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    esAdmin: ReturnType<typeof vi.fn>;
  };

  let router: {
    createUrlTree: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    authService = {
      isLoggedIn: vi.fn(),
      esAdmin: vi.fn()
    };

    router = {
      createUrlTree: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router }
      ]
    });
  });

  it('debe permitir el acceso cuando el usuario está autenticado y es administrador', () => {
    authService.isLoggedIn.mockReturnValue(true);
    authService.esAdmin.mockReturnValue(true);

    const resultado = TestBed.runInInjectionContext(() =>
      adminGuard({} as any, {} as any)
    );

    expect(resultado).toBe(true);
    expect(authService.isLoggedIn).toHaveBeenCalled();
    expect(authService.esAdmin).toHaveBeenCalled();
  });

  it('debe redirigir cuando el usuario está autenticado pero no es administrador', () => {
    authService.isLoggedIn.mockReturnValue(true);
    authService.esAdmin.mockReturnValue(false);

    const urlTree = {} as UrlTree;
    router.createUrlTree.mockReturnValue(urlTree);

    const resultado = TestBed.runInInjectionContext(() =>
      adminGuard({} as any, {} as any)
    );

    expect(resultado).toBe(urlTree);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/inicio']);
  });

  it('debe redirigir cuando el usuario no está autenticado', () => {
    authService.isLoggedIn.mockReturnValue(false);

    const urlTree = {} as UrlTree;
    router.createUrlTree.mockReturnValue(urlTree);

    const resultado = TestBed.runInInjectionContext(() =>
      adminGuard({} as any, {} as any)
    );

    expect(resultado).toBe(urlTree);
    expect(authService.esAdmin).not.toHaveBeenCalled();
    expect(router.createUrlTree).toHaveBeenCalledWith(['/inicio']);
  });
});
