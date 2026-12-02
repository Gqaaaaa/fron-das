import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () => import('./components/login/login.component').then((m) => m.LoginComponent),
    },
    {
        path: 'salon',
        loadComponent: () => import('./components/salon/salon.component').then((m) => m.SalonComponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['SERVER', 'CAJERO', 'ANFITRIONA'] }
    },
    {
        path: 'comandas/:idMesa',
        loadComponent: () => import('./components/comandas/comanda.component').then((m) => m.ComandaComponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['SERVER'] }
    },
    {
        path: 'cocina',
        loadComponent: () => import('./components/cocina-kds/cocina-kds.component').then((m) => m.CocinaKdsComponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['COCINA', 'ADMIN', 'ADMINISTRADOR'] }
    },
    {
        path: 'caja/:idMesa',
        loadComponent: () => import('./components/caja/caja.component').then((m) => m.CajaComponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['CAJERO'] }
    },
    {
        path: 'reportes-ventas',
        loadComponent: () => import('./components/reporte-ventas/reporte-ventas.component').then((m) => m.ReporteVentasComponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'ADMINISTRADOR', 'CAJERO'] }
    },
    {
        path: 'mermas',
        loadComponent: () => import('./components/mermas/mermas.component').then((m) => m.MermasComponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['COCINA', 'ADMIN', 'ADMINISTRADOR'] }
    },
    {
        path: 'predicciones',
        loadComponent: () => import('./components/predicciones/predicciones.component').then((m) => m.PrediccionesComponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'ADMINISTRADOR'] }
    },
    { path: '**', redirectTo: 'login' },
];