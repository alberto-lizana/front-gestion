import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { UsuarioRequest } from '../interfaces/usuario-request';
import { UsuarioResponse } from '../interfaces/usuario-response';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private url = `${environment.apiUrl}/usuario`

  crear(usuario: UsuarioRequest) {
    return this.http.post<UsuarioResponse>(`${this.url}/crear`, usuario);
  }

  obtenerPerfil() {
    return this.http.get<UsuarioResponse>(
        `${environment.apiUrl}/usuario/perfil`
    );
  }

  modificarNombre(nombre: string): Observable<UsuarioResponse> {
    return this.http.patch<UsuarioResponse>(`${this.url}/modificar-nombre`, { nombre });
  }

  modificarAppat(appat: string): Observable<UsuarioResponse>  {
    return this.http.patch<UsuarioResponse>(`${this.url}/modificar-appat`, { appat });
  }

}
