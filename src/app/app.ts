import { Component } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { SidebarComponent } from './components/sidebar/sidebar.component'; // 👈 Asegúrate de que la ruta a tu sidebar sea correcta

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent], // 👈 Importamos CommonModule, RouterOutlet y el Sidebar
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  title = 'Frontend';
  isLoginRoute: boolean = false;

  constructor(private router: Router) {
    // Escucha los cambios de ruta para saber si estamos en el login
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.isLoginRoute = event.url === '/login' || event.url === '/';
    });
  }
}