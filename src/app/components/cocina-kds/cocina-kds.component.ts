import { Component, OnInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { CocinaService } from './cocina.service';
import { Comanda } from '../comandas/comanda.model';
import { WebSocketService } from '../../shared/services/websocket.service';

@Component({
    selector: 'app-cocina-kds',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './cocina-kds.component.html',
    styleUrls: ['./cocina-kds.component.css']
})
export class CocinaKdsComponent implements OnInit, OnDestroy {
    private readonly intervaloMs = 1000; // Milisegundos entre cada actualización del contador

    comandasPendientes: Comanda[] = [];
    private wsSubscription?: Subscription;
    private contadorIntervalId?: ReturnType<typeof setInterval>;

    constructor(
        private readonly cocinaService: CocinaService,
        private readonly wsService: WebSocketService,
        private readonly cdr: ChangeDetectorRef,
        private readonly ngZone: NgZone
    ) { }

    ngOnInit(): void {
        this.cargarComandas();

        this.wsSubscription = this.wsService.listen('/topic/cocina').subscribe(() => {
            this.cargarComandas();
        });

        this.iniciarContadorContinuo();
    }

    ngOnDestroy(): void {
        if (this.wsSubscription) {
            this.wsSubscription.unsubscribe();
        }
        if (this.contadorIntervalId !== undefined) {
            clearInterval(this.contadorIntervalId);
        }
    }

    private iniciarContadorContinuo(): void {
        this.ngZone.runOutsideAngular(() => {
            this.contadorIntervalId = setInterval(() => {
                this.ngZone.run(() => {
                    this.cdr.detectChanges();
                });
            }, this.intervaloMs);
        });
    }

    cargarComandas(): void {
        this.cocinaService.listarComandasCocina().subscribe({
            next: (data) => {
                this.comandasPendientes = data;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error al cargar comandas para cocina:', err);
            }
        });
    }

    calcularTiempoTranscurrido(fechaCreacion: string | undefined): string {
        if (!fechaCreacion) return '0m 0s';
        const inicio = new Date(fechaCreacion).getTime();
        if (Number.isNaN(inicio)) return '0m 0s';

        const diferenciaMs = Math.max(0, Date.now() - inicio);
        const minutos = Math.floor(diferenciaMs / 60000);
        const segundos = Math.floor((diferenciaMs % 60000) / 1000);

        return `${minutos}m ${segundos}s`;
    }

    obtenerClaseSemaforo(fechaCreacion: string | undefined): string {
        if (!fechaCreacion) return 'semaforo-verde';
        const inicio = new Date(fechaCreacion).getTime();
        if (Number.isNaN(inicio)) return 'semaforo-verde';

        const minutos = Math.max(0, (Date.now() - inicio) / 60000);

        if (minutos > 10) {
            return 'semaforo-rojo';
        } else if (minutos > 5) {
            return 'semaforo-amarillo';
        } else {
            return 'semaforo-verde';
        }
    }

    cambiarEstado(idComanda: number | undefined, nuevoEstado: string): void {
        if (!idComanda) return;

        this.cocinaService.actualizarEstadoComanda(idComanda, nuevoEstado).subscribe({
            next: () => {
                if (nuevoEstado === 'LISTO') {
                    this.comandasPendientes = this.comandasPendientes.filter(c => c.idComanda !== idComanda);
                } else {
                    this.cargarComandas();
                }
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error al actualizar el estado de la comanda:', err);
            }
        });
    }
}