import { Routes } from '@angular/router';
import { Layout } from './components/layout/layout';
import { guestGuard } from './guards/guest-guard';
import { authGuard } from './guards/auth-guard';
import { roleGuard } from './guards/role-guard-guard';
import { adminGuard } from './guards/admin-guard';

import { ROLES } from './interfaces/roles';
import { Inicio } from './pages/inicio/inicio';

import { Productos } from './pages/productos/productos';
import { Registro } from './pages/registro/registro';
import { Perfil } from './pages/perfil/perfil';

export const routes: Routes = [

   // Sin navbar
  { path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then(m => m.Login),

  },

  { path: 'recuperar',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/recuperar-password/recuperar-password').then(m => m.RecuperarPassword),
  },
  {
    path: 'restablecer',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/restablecer-password/restablecer-password').then(m => m.RestablecerPassword),
  },

    {
    path: 'registro',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/registro/registro').then(m => m.Registro),
  },

  // Con navbar (layout)
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },

      { path: 'inicio', component: Inicio },

      {
        path: 'productos',
        component: Productos,
        canActivate: [roleGuard(
          ROLES.ADMIN,
          ROLES.GESTION_INVENTARIO,
          ROLES.USUARIO
        )],
      },

      { path: 'perfil', component: Perfil },
    ],
  },

  { path: '**', redirectTo: '' },
];