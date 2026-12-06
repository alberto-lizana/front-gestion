import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { authGuard } from './auth-guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {

  let authService: {
    isLoggedIn: ReturnType<typeof vi.fn>;
  };

  let router: {
    createUrlTree: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {

    authService = {
      isLoggedIn: vi.fn()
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

  it('debe permitir el acceso cuando el usuario está autenticado', () => {
    authService.isLoggedIn.mockReturnValue(true);
    
    const resultado = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any)
    );

    expect(resultado).toBe(true);
    expect(authService.isLoggedIn).toHaveBeenCalled();
  });

  it('debe redirigir cuando el usuario no está autenticado', () => {
    authService.isLoggedIn.mockReturnValue(false);
    
    const urlTree = {} as UrlTree;
    router.createUrlTree.mockReturnValue(urlTree);
  
    const resultado = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any)
    );
    
    expect(resultado).toBe(urlTree);
    expect(authService.isLoggedIn).toHaveBeenCalled();
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
  });

  
});
