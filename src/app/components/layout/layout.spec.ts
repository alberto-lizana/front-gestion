import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Layout } from './layout';
import { AuthService } from '../../services/auth.service';

describe('Layout', () => {
  let component: Layout; // Accede a la lógica TypeScript
  let fixture: ComponentFixture<Layout>; // Accede al HTML

  const authMock = {
    username: vi.fn().mockReturnValue('usuario123'),
    hasAnyRole: vi.fn().mockReturnValue(true),
    logout: vi.fn()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Layout],
      providers: [
        { provide: AuthService, useValue: authMock },
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Layout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });


  it('debe iniciar con el menú cerrado', () => {
    expect(component.menuAbierto()).toBe(false);
  });


  it('debe abrir el menú al presionar el botón', () => {
    const boton = fixture.nativeElement.querySelector('.navbar-toggler');

    boton.click();
    fixture.detectChanges();

    expect(component.menuAbierto()).toBe(true);

    const menu = fixture.nativeElement.querySelector('.navbar-collapse');

    expect(menu.classList.contains('show')).toBe(true);
  });


  it('debe cerrar el menú al presionar nuevamente el botón', () => {
    const boton = fixture.nativeElement.querySelector('.navbar-toggler');

    component.menuAbierto.set(true);
    fixture.detectChanges();

    boton.click();
    fixture.detectChanges();

    expect(component.menuAbierto()).toBe(false);

    const menu = fixture.nativeElement.querySelector('.navbar-collapse');

    expect(menu.classList.contains('show')).toBe(false);
  });


  it('debe mostrar el enlace Productos cuando el usuario tiene permisos', () => {
    const enlace = fixture.nativeElement.querySelector('a[routerLink="/productos"]');

    expect(enlace).not.toBeNull();
  });


  it('debe mostrar el nombre del usuario', () => {
    const nombre = fixture.nativeElement.querySelector('.navbar-text');

    expect(nombre.textContent.trim()).toBe('usuario123');
  });


  it('debe ejecutar logout al presionar cerrar sesión', () => {
    const botones = fixture.nativeElement.querySelectorAll('button');
    const botonCerrarSesion = botones[1];

    botonCerrarSesion.click();

    expect(authMock.logout).toHaveBeenCalled();
  });


  it('debe mostrar los enlaces de Inicio y Mi perfil', () => {
    const inicio = fixture.nativeElement.querySelector('a[routerLink="/inicio"]');
    const perfil = fixture.nativeElement.querySelector('a[routerLink="/perfil"]');

    expect(inicio).not.toBeNull();
    expect(perfil).not.toBeNull();
  });


  it('no debe mostrar Productos cuando el usuario no tiene permisos', async () => {
    authMock.hasAnyRole.mockReturnValue(false);

    await TestBed.resetTestingModule();

    await TestBed.configureTestingModule({
      imports: [Layout],
      providers: [
        { provide: AuthService, useValue: authMock },
        provideRouter([])
      ]
    }).compileComponents();

    const nuevoFixture = TestBed.createComponent(Layout);
    nuevoFixture.detectChanges();

    const enlace = nuevoFixture.nativeElement.querySelector('a[routerLink="/productos"]');

    expect(enlace).toBeNull();

    authMock.hasAnyRole.mockReturnValue(true);
  });
});
