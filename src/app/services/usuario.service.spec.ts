import { TestBed } from '@angular/core/testing';
import { UsuarioService } from './usuario.service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { UsuarioResponse } from '../interfaces/usuario-response';
import { UsuarioRolResponse } from '../interfaces/usuario-rol-response';
import { ROLES } from '../interfaces/roles';
import { RolResponse } from '../interfaces/rol-response';
import { environment } from '../../environments/environment';
import { UsuarioRequest } from '../interfaces/usuario-request';

describe('UsuarioService', () => {
  
  let httpMock: HttpTestingController;

  let service: UsuarioService;

  let rol_gestion_inventario : RolResponse = {
    id: 2,
    nombre: ROLES.GESTION_INVENTARIO
  }

  let rol_admin: RolResponse = {
    id: 1,
    nombre: ROLES.ADMIN
  } 

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]});

    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(UsuarioService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  
  it('debe crear un usuario correctamente', () => {

    const usuarioRol1: UsuarioRolResponse = {
      id: 1,
      id_usuario: 1,
      rol: rol_admin
    };

    const usuarioRol2: UsuarioRolResponse = {
      id: 2,
      id_usuario: 1,
      rol: rol_gestion_inventario
    };

    const usuarioRequest: UsuarioRequest = {
      username: 'Trashed',
      password: '12345678',
      nombre: 'Alberto',
      appat: 'Lizana',
      email: 'alberto@gmail.com'
    };

    const mockResponse: UsuarioResponse = {
      id: 1,
      username: usuarioRequest.username,
      nombre: usuarioRequest.nombre,
      appat: usuarioRequest.appat,
      email: usuarioRequest.email,
      isActive: true,
      asignacionesRoles: [usuarioRol1, usuarioRol2]
    };

    service.crear(usuarioRequest).subscribe((usuario) => {

      expect(usuario).toEqual(mockResponse);
      expect(usuario.id).toBe(1);
      expect(usuario.username).toBe(usuarioRequest.username);

    });

    const req = httpMock.expectOne(
      request => request.url === `${environment.apiUrl}/usuario/crear` &&
      request.method === 'POST'
    );

    expect(req.request.body).toEqual(usuarioRequest);

    req.flush(mockResponse, 
      {status: 201, statusText: 'CREATED'}
    );

  });

  it('se obtiene los datos del usuario consultante correctamente', () => {

    const usuario = {
      id: 1,
      username: 'Trashed',
      nombre: 'icognito',
      appat: 'quien sabe',
      email: 'null@gmail.com',
    };

    const usuarioRol1: UsuarioRolResponse = {
      id: 1,
      id_usuario: 1,
      rol: rol_admin
    };

    const usuarioRol2: UsuarioRolResponse = {
      id: 2,
      id_usuario: 1,
      rol: rol_gestion_inventario
    };

    const mockResponse: UsuarioResponse = {
      id: usuario.id,
      username: usuario.username,
      nombre: usuario.nombre,
      appat: usuario.appat,
      email: usuario.email,
      isActive: true,
      asignacionesRoles: [usuarioRol1, usuarioRol2]
    };

    service.obtenerPerfil().subscribe((perfil) => {
      expect(perfil).toEqual(mockResponse);
      expect(perfil.id).toBe(usuario.id);
      expect(perfil.username).toBe(usuario.username);
      expect(perfil.asignacionesRoles.length).toBe(2);
    });

    const req = httpMock.expectOne(
      request => request.url === `${environment.apiUrl}/usuario/perfil` &&
      request.method === 'GET'
    );

    req.flush(mockResponse, 
      { status: 200, statusText: 'OK'}
    );
    
  });


});
