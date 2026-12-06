import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { guestGuard } from './guest-guard';

import { AuthService } from '../services/auth.service';

describe('guestGuard', () => {

  let authService: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    esAdmin: ReturnType<typeof vi.fn>;
  }

  let router: {
    createUrlTree: ReturnType<typeof vi.fn>;
  } 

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

  it('debe permitir el acceso cuando el usuario no está autenticado', () => {
    authService.isLoggedIn.mockReturnValue(false);

    const resultado = TestBed.runInInjectionContext(() =>
      guestGuard({} as any, {} as any)
    );

    expect(resultado).toBe(true);
    expect(authService.esAdmin).not.toHaveBeenCalled();
    expect(authService.isLoggedIn).toHaveBeenCalled();
  });

  it('debe redirigir cuando el usuario está autenticado y es administrador', () => {
    authService.isLoggedIn.mockReturnValue(true);
    authService.esAdmin.mockReturnValue(true);

    const urlTree = {} as UrlTree;

    router.createUrlTree.mockReturnValue(urlTree);

    const resultado = TestBed.runInInjectionContext(() =>
      guestGuard({} as any, {} as any)
    );

    expect(resultado).toBe(urlTree);
    expect(authService.isLoggedIn).toHaveBeenCalled();
    expect(authService.esAdmin).toHaveBeenCalled();
    expect(router.createUrlTree).toHaveBeenCalledWith(['/productos']);
  });

  it('debe redirigir cuando el usuario está autenticado y no es administrador', () => {
    authService.isLoggedIn.mockReturnValue(true);
    authService.esAdmin.mockReturnValue(false);

    const urlTree = {} as UrlTree;

    router.createUrlTree.mockReturnValue(urlTree);

    const resultado = TestBed.runInInjectionContext(() =>
      guestGuard({} as any, {} as any)
    );

    expect(resultado).toBe(urlTree);
    expect(authService.isLoggedIn).toHaveBeenCalled();
    expect(authService.esAdmin).toHaveBeenCalled();
    expect(router.createUrlTree).toHaveBeenCalledWith(['/inicio']);
  });
});
