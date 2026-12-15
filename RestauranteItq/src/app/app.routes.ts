import { Routes } from '@angular/router';
import { CartaP } from './carta-p/carta-p';
import { Inicio } from './inicio';
import { Pedido } from './pedido/pedido';
import { Categorias } from './categorias/categorias';
import { Reporte } from './reporte/reporte';
import { Login } from './login/login';
import { Panel } from './panel/panel';
import { AdminPlatos } from './pages/admin-platos/admin-platos';
import { AdminMesas } from './pages/admin-mesas/admin-mesas';
import { AdminUsuarios } from './pages/admin-usuarios/admin-usuarios';
import { PlatoForm } from './pages/plato-form/plato-form';
import { Mesero } from './pages/mesero/mesero';
import { Cocina } from './pages/cocina/cocina';
import { SinPermiso } from './pages/sin-permiso/sin-permiso';
import { authGuard } from './guards/auth-guard';
import { rolGuard } from './guards/rol-guard';

const soloAdmin = {
  canActivate: [authGuard, rolGuard],
  data: { roles: ['Administrador'] },
};

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'login', component: Login },
  { path: 'menu', component: CartaP },
  { path: 'carta', component: CartaP },
  { path: 'carta/:categoriaId', component: CartaP },
  { path: 'categorias', component: Categorias },
  { path: 'pedido', component: Pedido },
  {
    path: 'panel',
    component: Panel,
    canActivate: [authGuard, rolGuard],
    data: { roles: ['Administrador', 'Mesero', 'Cocina'] },
  },
  {
    path: 'mesero',
    component: Mesero,
    canActivate: [authGuard, rolGuard],
    data: { roles: ['Mesero', 'Administrador'] },
  },
  {
    path: 'cocina',
    component: Cocina,
    canActivate: [authGuard, rolGuard],
    data: { roles: ['Cocina', 'Administrador'] },
  },
  {
    path: 'sin-permiso',
    component: SinPermiso,
    canActivate: [authGuard],
  },
  { path: 'reporte', component: Reporte, ...soloAdmin },
  { path: 'admin/platos', component: AdminPlatos, ...soloAdmin },
  { path: 'admin/platos/nuevo', component: PlatoForm, ...soloAdmin },
  { path: 'admin/platos/:id', component: PlatoForm, ...soloAdmin },
  {
    path: 'admin/mesas',
    component: AdminMesas,
    canActivate: [authGuard, rolGuard],
    data: { roles: ['Administrador', 'Mesero'] },
  },
  { path: 'admin/usuarios', component: AdminUsuarios, ...soloAdmin },
];
