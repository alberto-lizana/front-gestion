import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { of, throwError } from 'rxjs';

import { Perfil } from './perfil';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioResponse } from '../../interfaces/usuario-response';

describe('Perfil', () => {

  let fixture: ComponentFixture<Perfil>;
  let componente: Perfil;

  const perfilMock: UsuarioResponse = {
    id: 1,
    username: 'usuario123.A',
    nombre: 'Juan',
    appat: 'Pérez',
    email: 'juan@correo.com',
    isActive: true,
    asignacionesRoles: [
      {
        id: 1,
        id_usuario: 1,
        rol: {
          id: 1,
          nombre: 'ROLE_USUARIO'
        }
      }
    ]
  };

  const usuarioServiceMock = {
    obtenerPerfil: vi.fn(),
    modificarNombre: vi.fn(),
    modificarAppat: vi.fn()
  };

  function iniciar(): void {
    fixture = TestBed.createComponent(Perfil);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  }

  function html(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [
        {
          provide: UsuarioService,
          useValue: usuarioServiceMock
        }
      ]
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debería crearse correctamente', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    expect(componente).toBeTruthy();
  });

  it('debería solicitar el perfil al inicializar', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    expect(usuarioServiceMock.obtenerPerfil).toHaveBeenCalledOnce();
  });

  it('debería cargar correctamente los datos del usuario', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    expect(componente.usuario()).toEqual(perfilMock);
    expect(componente.cargando()).toBe(false);

    expect(componente.form.getRawValue()).toEqual({
      nombre: 'Juan',
      appat: 'Pérez'
    });
  });

  it('debería mostrar los datos del usuario en el HTML', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    const elemento = html();

    expect(elemento.querySelector('h4')?.textContent).toContain('usuario123.A');
    expect(elemento.textContent).toContain('juan@correo.com');
    expect(elemento.textContent).toContain('Activo');
    expect(elemento.textContent).toContain('USUARIO');

    expect(
      (elemento.querySelector('[formControlName="nombre"]') as HTMLInputElement).value
    ).toBe('Juan');

    expect(
      (elemento.querySelector('[formControlName="appat"]') as HTMLInputElement).value
    ).toBe('Pérez');
  });

  it('debería mostrar el estado inactivo cuando el usuario no está activo', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(
      of({ ...perfilMock, isActive: false })
    );

    iniciar();

    expect(html().textContent).toContain('Inactivo');
    expect(html().querySelector('.badge.bg-danger')).toBeTruthy();
  });

  it('debería marcar el formulario como pristine después de cargar los datos', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    expect(componente.form.pristine).toBe(true);
  });

  it('debería mostrar un mensaje cuando falla la carga del perfil', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    usuarioServiceMock.obtenerPerfil.mockReturnValue(
      throwError(() => new Error('Error de servidor'))
    );

    iniciar();

    expect(componente.cargando()).toBe(false);
    expect(componente.mensajeError()).toBe('No se pudo cargar tu perfil.');
    expect(html().textContent).toContain('No se pudo cargar tu perfil.');
  });

  it('debería mostrar el mensaje de error en lugar del formulario', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    usuarioServiceMock.obtenerPerfil.mockReturnValue(
      throwError(() => new Error('Error'))
    );

    iniciar();

    expect(html().querySelector('.alert-danger')).toBeTruthy();
    expect(html().querySelector('form')).toBeNull();
  });

  it('debería tener los campos del formulario obligatorios', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.form.setValue({
      nombre: '',
      appat: ''
    });

    expect(componente.form.invalid).toBe(true);
    expect(componente.form.controls.nombre.hasError('required')).toBe(true);
    expect(componente.form.controls.appat.hasError('required')).toBe(true);
  });

  it('debería validar la longitud mínima de los campos', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.form.setValue({
      nombre: 'Al',
      appat: 'Pe'
    });

    expect(componente.form.controls.nombre.hasError('minlength')).toBe(true);
    expect(componente.form.controls.appat.hasError('minlength')).toBe(true);
  });

  it('debería validar la longitud máxima de los campos', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.form.setValue({
      nombre: 'A'.repeat(51),
      appat: 'B'.repeat(51)
    });

    expect(componente.form.controls.nombre.hasError('maxlength')).toBe(true);
    expect(componente.form.controls.appat.hasError('maxlength')).toBe(true);
  });


  it('no debería guardar si no existe un usuario cargado', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.usuario.set(null);
    componente.guardar();

    expect(usuarioServiceMock.modificarNombre).not.toHaveBeenCalled();
    expect(usuarioServiceMock.modificarAppat).not.toHaveBeenCalled();
  });

  it('debería marcar los campos como touched si el formulario es inválido', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.form.setValue({
      nombre: '',
      appat: ''
    });

    componente.guardar();

    expect(componente.form.controls.nombre.touched).toBe(true);
    expect(componente.form.controls.appat.touched).toBe(true);

    expect(usuarioServiceMock.modificarNombre).not.toHaveBeenCalled();
    expect(usuarioServiceMock.modificarAppat).not.toHaveBeenCalled();
  });

  it('debería mostrar un mensaje si no existen cambios', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.guardar();

    expect(componente.mensajeExito()).toBe('No hay cambios que guardar.');
    expect(usuarioServiceMock.modificarNombre).not.toHaveBeenCalled();
    expect(usuarioServiceMock.modificarAppat).not.toHaveBeenCalled();
  });

  it('debería modificar solamente el nombre', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    usuarioServiceMock.modificarNombre.mockReturnValue(
      of({ ...perfilMock, nombre: 'Pedro' })
    );

    iniciar();

    componente.form.controls.nombre.setValue('Pedro');
    componente.guardar();

    expect(usuarioServiceMock.modificarNombre).toHaveBeenCalledWith('Pedro');
    expect(usuarioServiceMock.modificarAppat).not.toHaveBeenCalled();

    expect(componente.usuario()?.nombre).toBe('Pedro');
    expect(componente.mensajeExito()).toBe('Tus datos fueron actualizados.');
    expect(componente.guardando()).toBe(false);
  });

  it('debería modificar solamente el apellido paterno', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    usuarioServiceMock.modificarAppat.mockReturnValue(
      of({ ...perfilMock, appat: 'González' })
    );

    iniciar();

    componente.form.controls.appat.setValue('González');
    componente.guardar();

    expect(usuarioServiceMock.modificarAppat).toHaveBeenCalledWith('González');
    expect(usuarioServiceMock.modificarNombre).not.toHaveBeenCalled();

    expect(componente.usuario()?.appat).toBe('González');
    expect(componente.mensajeExito()).toBe('Tus datos fueron actualizados.');
  });

  it('debería modificar el nombre y el apellido paterno', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    usuarioServiceMock.modificarNombre.mockReturnValue(
      of({ ...perfilMock, nombre: 'Pedro' })
    );

    usuarioServiceMock.modificarAppat.mockReturnValue(
      of({ ...perfilMock, nombre: 'Pedro', appat: 'González' })
    );

    iniciar();

    componente.form.setValue({
      nombre: 'Pedro',
      appat: 'González'
    });

    componente.guardar();

    expect(usuarioServiceMock.modificarNombre).toHaveBeenCalledWith('Pedro');
    expect(usuarioServiceMock.modificarAppat).toHaveBeenCalledWith('González');

    expect(componente.usuario()?.nombre).toBe('Pedro');
    expect(componente.usuario()?.appat).toBe('González');

    expect(componente.mensajeExito()).toBe('Tus datos fueron actualizados.');
  });

  it('debería ejecutar las modificaciones en orden', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    const orden: string[] = [];

    usuarioServiceMock.modificarNombre.mockImplementation(() => {
      orden.push('nombre');
      return of({ ...perfilMock, nombre: 'Pedro' });
    });

    usuarioServiceMock.modificarAppat.mockImplementation(() => {
      orden.push('appat');
      return of({ ...perfilMock, nombre: 'Pedro', appat: 'González' });
    });

    iniciar();

    componente.form.setValue({
      nombre: 'Pedro',
      appat: 'González'
    });

    componente.guardar();

    expect(orden).toEqual(['nombre', 'appat']);
  });

  it('debería mostrar el error devuelto por el servidor', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    usuarioServiceMock.modificarNombre.mockReturnValue(
      throwError(() => ({
        error: {
          message: 'Error al actualizar el nombre'
        }
      }))
    );

    iniciar();

    componente.form.controls.nombre.setValue('Pedro');
    componente.guardar();

    expect(componente.guardando()).toBe(false);
    expect(componente.mensajeError()).toBe('Error al actualizar el nombre');
    expect(componente.mensajeExito()).toBe('');
  });

  it('debería mostrar un mensaje genérico cuando el servidor no devuelve mensaje', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    usuarioServiceMock.modificarNombre.mockReturnValue(
      throwError(() => ({}))
    );

    iniciar();

    componente.form.controls.nombre.setValue('Pedro');
    componente.guardar();

    expect(componente.mensajeError()).toBe(
      'No se pudieron guardar los cambios.'
    );

    expect(componente.guardando()).toBe(false);
  });


  it('debería restablecer los datos originales del usuario', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.form.setValue({
      nombre: 'Pedro',
      appat: 'González'
    });

    componente.restablecer();

    expect(componente.form.getRawValue()).toEqual({
      nombre: 'Juan',
      appat: 'Pérez'
    });

    expect(componente.form.pristine).toBe(true);
  });

  it('debería limpiar los mensajes al restablecer', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.mensajeError.set('Error de prueba');
    componente.mensajeExito.set('Éxito de prueba');

    componente.restablecer();

    expect(componente.mensajeError()).toBe('');
    expect(componente.mensajeExito()).toBe('');
  });

  it('no debería modificar el formulario si no existe un usuario al restablecer', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.usuario.set(null);

    componente.form.setValue({
      nombre: 'Pedro',
      appat: 'González'
    });

    componente.restablecer();

    expect(componente.form.getRawValue()).toEqual({
      nombre: 'Pedro',
      appat: 'González'
    });

    expect(componente.mensajeError()).toBe('');
    expect(componente.mensajeExito()).toBe('');
  });


  it('debería mostrar el spinner mientras carga el perfil', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.cargando.set(true);
    fixture.detectChanges();

    expect(html().querySelector('.spinner-border')).toBeTruthy();
    expect(html().querySelector('form')).toBeNull();
  });

  it('debería deshabilitar los botones cuando el formulario está pristine', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    const botones = html().querySelectorAll('button');

    expect(botones[0].disabled).toBe(true);
    expect(botones[1].disabled).toBe(true);
  });

  it('debería habilitar los botones cuando existen cambios válidos', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.form.controls.nombre.setValue('Pedro');
    componente.form.markAsDirty();

    fixture.detectChanges();

    const botones = html().querySelectorAll('button');

    expect(botones[0].disabled).toBe(false);
    expect(botones[1].disabled).toBe(false);
  });

  it('debería mostrar el mensaje de éxito en el HTML', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.mensajeExito.set('Tus datos fueron actualizados.');
    fixture.detectChanges();

    expect(html().querySelector('.alert-success')?.textContent)
      .toContain('Tus datos fueron actualizados.');
  });

  it('debería mostrar el mensaje de error en el HTML', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.mensajeError.set('Error de prueba');
    fixture.detectChanges();

    expect(html().querySelector('.alert-danger')?.textContent)
      .toContain('Error de prueba');
  });

  it('debería ejecutar restablecer al pulsar el botón Descartar', () => {
    usuarioServiceMock.obtenerPerfil.mockReturnValue(of(perfilMock));

    iniciar();

    componente.form.controls.nombre.setValue('Pedro');
    componente.form.markAsDirty();
    fixture.detectChanges();

    const boton = html().querySelector('.btn-outline-secondary') as HTMLButtonElement;

    boton.click();
    fixture.detectChanges();

    expect(componente.form.controls.nombre.value).toBe('Juan');
    expect(componente.form.pristine).toBe(true);
  });

});
