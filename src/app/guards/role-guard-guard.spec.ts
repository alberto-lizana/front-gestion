import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { roleGuard } from './role-guard-guard';
import { AuthService } from '../services/auth.service';
import { ROLES } from '../interfaces/roles';

describe('roleGuard', () => {

  let authService: { hasAnyRole: ReturnType<typeof vi.fn> };
  let router: { createUrlTree: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    authService = {
      hasAnyRole: vi.fn()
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

  it('debe permitir el acceso cuando el usuario tiene un rol permitido', () => {
    authService.hasAnyRole.mockReturnValue(true);

    const guard = roleGuard(ROLES.ADMIN);

    const resultado = TestBed.runInInjectionContext(() =>
      guard({} as any, {} as any)
    );

    expect(resultado).toBe(true);
    expect(authService.hasAnyRole).toHaveBeenCalledWith(ROLES.ADMIN);
  });

  it('debe redirigir a inicio cuando el usuario no tiene un rol permitido', () => {
    const urlTree = {} as UrlTree;

    authService.hasAnyRole.mockReturnValue(false);
    router.createUrlTree.mockReturnValue(urlTree);

    const guard = roleGuard(ROLES.ADMIN);

    const resultado = TestBed.runInInjectionContext(() =>
      guard({} as any, {} as any)
    );

    expect(resultado).toBe(urlTree);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/inicio']);
  });
});
