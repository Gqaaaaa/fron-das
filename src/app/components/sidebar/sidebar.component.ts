import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
    esAdmin = false;
    puedeVerReportes = false;
    puedeVerMermas = false;
    rolUsuario = '';

    constructor(private router: Router) { }

    ngOnInit(): void {
        const rolCrudo = localStorage.getItem('rol') || '';
        this.rolUsuario = rolCrudo.trim().toUpperCase();

        this.esAdmin = this.rolUsuario === 'ADMIN' || this.rolUsuario === 'ADMINISTRADOR';
        this.puedeVerReportes = this.esAdmin || this.rolUsuario === 'CAJERO';
        this.puedeVerMermas = this.esAdmin || this.rolUsuario === 'COCINA';
    }

    cerrarSesion(): void {
        localStorage.clear();
        this.router.navigate(['/login']);
    }
}