import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject, of, throwError } from 'rxjs';
import { Perfil } from './perfil';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioResponse } from '../../interfaces/usuario-response';

describe('Perfil', () => {
  let fixture: ComponentFixture<Perfil>;
  let component: Perfil;

  let usuarioServiceMock: {
    obtenerPerfil: ReturnType<typeof vi.fn>;
  };

  const perfilMock = {
    username: 'usuario123',
    isActive: true,
    nombre: 'Juan',
    appat: 'Pérez',
    email: 'juan@correo.com',
    asignacionesRoles: [
      { id: 1, rol: { nombre: 'ROLE_ADMIN' } },
      { id: 2, rol: { nombre: 'ROLE_USUARIO' } }
    ]
  } as unknown as UsuarioResponse;

  const html = () => fixture.nativeElement as HTMLElement;

  const iniciar = () => {
    fixture.detectChanges();
  };

  beforeEach(async () => {
    usuarioServiceMock = {
      obtenerPerfil: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [{ provide: UsuarioService, useValue: usuarioServiceMock }]
    }).compileComponents();

    fixture = TestBed.createComponent(Perfil);
    component = fixture.componentInstance;
  });

  it('debería crear el componente', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    expect(component).toBeTruthy();
  });


  describe('ngOnInit', () => {
    it('debería pedir el perfil al servicio al iniciar', () => {
      usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

      iniciar();

      expect(usuarioServiceMock.obtenerPerfil).toHaveBeenCalledTimes(1);
    });


    it('debería guardar el perfil recibido en el signal usuario', () => {
      usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

      iniciar();

      expect(component.usuario()).toEqual(perfilMock);
    });


    it('debería iniciar con usuario en null antes de recibir respuesta', () => {
      usuarioServiceMock.obtenerPerfil.mockReturnValue(new Subject());

      iniciar();

      expect(component.usuario()).toBeNull();
    });
  });

  
  describe('plantilla', () => {
    it('debería mostrar "Cargando perfil..." mientras no hay datos', () => {
      usuarioServiceMock.obtenerPerfil.mockReturnValue(new Subject());

      iniciar();

      expect(html().textContent).toContain('Cargando perfil...');
      expect(html().querySelector('.card')).toBeNull();
    });


    it('debería mostrar los datos del usuario cuando llega el perfil', () => {
      usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

      iniciar();

      const texto = html().textContent;
      expect(texto).not.toContain('Cargando perfil...');
      expect(html().querySelector('h4')?.textContent).toContain('usuario123');
      expect(texto).toContain('Juan Pérez');
      expect(texto).toContain('juan@correo.com');
    });


    it('debería mostrar el badge "Activo" en verde cuando isActive es true', () => {
      usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

      iniciar();

      const badge = html().querySelector('.text-center .badge') as HTMLElement;
      expect(badge.textContent?.trim()).toBe('Activo');
      expect(badge.classList.contains('bg-success')).toBe(true);
      expect(badge.classList.contains('bg-danger')).toBe(false);
    });


    it('debería mostrar el badge "Inactivo" en rojo cuando isActive es false', () => {
      usuarioServiceMock.obtenerPerfil.mockReturnValue(
        of({ ...perfilMock, isActive: false })
      );

      iniciar();

      const badge = html().querySelector('.text-center .badge') as HTMLElement;
      expect(badge.textContent?.trim()).toBe('Inactivo');
      expect(badge.classList.contains('bg-danger')).toBe(true);
      expect(badge.classList.contains('bg-success')).toBe(false);
    });


    it('debería mostrar un badge por cada rol sin el prefijo ROLE_', () => {
      usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

      iniciar();

      const roles = Array.from(html().querySelectorAll('.bg-primary')).map(
        (el) => el.textContent?.trim()
      );
      expect(roles).toEqual(['ADMIN', 'USUARIO']);
    });


    it('no debería mostrar badges de roles si el usuario no tiene roles', () => {
      usuarioServiceMock.obtenerPerfil.mockReturnValue(
        of({ ...perfilMock, asignacionesRoles: [] })
      );

      iniciar();

      expect(html().querySelectorAll('.bg-primary').length).toBe(0);
    });
  });


  describe('errores', () => {
    it('debería registrar el error en consola y no guardar usuario', () => {
      const consolaSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const error = new HttpErrorResponse({ status: 500 });
      usuarioServiceMock.obtenerPerfil.mockReturnValue(throwError(() => error));

      iniciar();

      expect(consolaSpy).toHaveBeenCalledWith('Error al obtener perfil:', error);
      expect(component.usuario()).toBeNull();
    });


    it('debería seguir mostrando "Cargando perfil..." si falla la petición', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      usuarioServiceMock.obtenerPerfil.mockReturnValue(
        throwError(() => new HttpErrorResponse({ status: 500 }))
      );

      iniciar();

      expect(html().textContent).toContain('Cargando perfil...');
    });
  });

});