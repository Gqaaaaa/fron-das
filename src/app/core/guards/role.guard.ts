import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const expectedRoles: string[] = route.data['roles'] || [];

    let userRole = authService.getUserRole();

    if (!userRole) {
        const usuarioSesion = localStorage.getItem('usuario_sesion');
        if (usuarioSesion) {
            const usuario = JSON.parse(usuarioSesion);
            userRole = usuario.rol;
        }
    }

    const rolUpper = userRole ? userRole.toUpperCase() : '';

    // Si el usuario es Administrador, pasa libremente a cualquier ruta
    if (rolUpper === 'ADMINISTRADOR' || rolUpper === 'ADMIN' || expectedRoles.map(r => r.toUpperCase()).includes(rolUpper)) {
        return true;
    }

    // Si no tiene permiso, redirige en silencio a su área correspondiente según su rol
    switch (rolUpper) {
        case 'SERVER':
        case 'MOZO':
            router.navigate(['/salon']);
            break;
        case 'COCINA': // 👈 Usar 'COCINA' en lugar de 'COCINERO'
            router.navigate(['/cocina']);
            break;
        case 'CAJERO':
            router.navigate(['/salon']);
            break;
        case 'ANFITRIONA':
            router.navigate(['/lista-espera']);
            break;
        default:
            router.navigate(['/login']);
            break;
    }

    return false;
};