import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrediccionService, PrediccionRequest, PrediccionResponse } from './prediccion.service';

@Component({
  selector: 'app-predicciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './predicciones.component.html',
  styleUrls: ['./predicciones.component.css']
})
export class PrediccionesComponent {
  private prediccionService = inject(PrediccionService);

  modo: 'carta' | 'individual' = 'carta';

  platosDisponibles: string[] = [
    'Baby Back Ribs (Full Rack)',
    'Bacon Ranch Burger',
    'Boneless Buffalo Wings',
    'Chicken Crispers',
    'Fajitas Mixtas (Res y Pollo)',
    'Oldtimer Burger',
    'Texas Cheese Fries',
    'Triple Dipper'
  ];

  formulario: PrediccionRequest = {
    producto: 'Baby Back Ribs (Full Rack)',
    fecha: new Date().toISOString().split('T')[0],
    es_festivo: false,
    evento_local: false,
    reservas_previas: 35
  };

  resultados: PrediccionResponse[] = [];
  cargando = false;
  mensajeError = '';

  diasNombre = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  get totalPlatosEstimados(): number {
    return this.resultados.reduce((acc, item) => acc + item.cantidad_estimada, 0);
  }

  get platoEstrella(): PrediccionResponse | null {
    return this.resultados.length > 0 ? this.resultados[0] : null;
  }

  cambiarModo(nuevoModo: 'carta' | 'individual'): void {
    this.modo = nuevoModo;
    this.resultados = [];
    this.mensajeError = '';
    if (nuevoModo === 'individual' && !this.formulario.producto) {
      this.formulario.producto = this.platosDisponibles[0];
    }
  }

  consultarIA(): void {
    this.cargando = true;
    this.mensajeError = '';

    if (this.modo === 'individual') {
      if (!this.formulario.producto?.trim()) {
        this.mensajeError = 'Selecciona un plato de la lista.';
        this.cargando = false;
        return;
      }

      this.prediccionService.predecirProducto(this.formulario).subscribe({
        next: (res) => {
          this.resultados = [res];
          this.cargando = false;
        },
        error: (err) => this.manejarError(err)
      });
    } else {
      this.prediccionService.predecirTodaLaCarta(this.formulario).subscribe({
        next: (lista) => {
          this.resultados = [...lista].sort((a, b) => b.cantidad_estimada - a.cantidad_estimada);
          if (lista.length > 0) {
            this.platosDisponibles = lista.map((item) => item.producto).sort();
          }
          this.cargando = false;
        },
        error: (err) => this.manejarError(err)
      });
    }
  }

  esDemandaAlta(cantidad: number): boolean {
    if (!this.platoEstrella || this.platoEstrella.cantidad_estimada === 0) return false;
    return cantidad >= this.platoEstrella.cantidad_estimada * 0.7;
  }

  private manejarError(err: any): void {
    if (err.status === 401 || err.status === 403) {
      this.mensajeError = 'Acceso denegado (403). Verifica los permisos del endpoint /api/predicciones.';
    } else if (err.status === 400 || err.status === 404) {
      this.mensajeError = 'El plato seleccionado no coincide con los registros del modelo.';
    } else {
      this.mensajeError = 'No se pudo conectar con el servicio de IA. Verifica que Spring Boot y Python estén activos.';
    }
    this.cargando = false;
  }
}