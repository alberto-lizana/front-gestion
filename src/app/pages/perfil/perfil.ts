import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, concat, toArray } from 'rxjs';

import { UsuarioService } from '../../services/usuario.service';
import { UsuarioResponse } from '../../interfaces/usuario-response';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './perfil.html'
})
export class Perfil implements OnInit {

  private readonly usuarioService = inject(UsuarioService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly usuario = signal<UsuarioResponse | null>(null);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly mensajeError = signal('');
  readonly mensajeExito = signal('');

  readonly form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    appat: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
  });

  ngOnInit(): void {
    this.usuarioService.obtenerPerfil().subscribe({
      next: (data) => {
        this.cargarEnFormulario(data);
        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al obtener perfil:', error);
        this.mensajeError.set('No se pudo cargar tu perfil.');
        this.cargando.set(false);
      }
    });
  }

  private cargarEnFormulario(u: UsuarioResponse): void {
    this.usuario.set(u);
    this.form.setValue({
      nombre: u.nombre,
      appat: u.appat,
    });
    this.form.markAsPristine();
  }

  guardar(): void {
    const original = this.usuario();
    if (!original) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const cambios: Observable<UsuarioResponse>[] = [];

    if (v.nombre !== original.nombre) cambios.push(this.usuarioService.modificarNombre(v.nombre));
    if (v.appat !== original.appat) cambios.push(this.usuarioService.modificarAppat(v.appat));

    this.mensajeError.set('');
    this.mensajeExito.set('');

    if (cambios.length === 0) {
      this.mensajeExito.set('No hay cambios que guardar.');
      return;
    }

    this.guardando.set(true);

    concat(...cambios).pipe(toArray()).subscribe({
      next: (respuestas) => {
        this.cargarEnFormulario(respuestas[respuestas.length - 1]);
        this.guardando.set(false);
        this.mensajeExito.set('Tus datos fueron actualizados.');
      },
      error: (error) => {
        console.error('Error al guardar:', error);
        this.guardando.set(false);
        this.mensajeError.set(error.error?.message ?? 'No se pudieron guardar los cambios.');
      }
    });
  }

  restablecer(): void {
    const u = this.usuario();
    if (u) this.cargarEnFormulario(u);
    this.mensajeError.set('');
    this.mensajeExito.set('');
  }
}