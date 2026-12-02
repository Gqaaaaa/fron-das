import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReporteService } from '../../shared/services/reporte.service';

@Component({
    selector: 'app-reporte-ventas',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './reporte-ventas.component.html',
    styleUrls: ['./reporte-ventas.component.css']
})
export class ReporteVentasComponent implements OnInit {
    fechaSeleccionada: string = '';
    reporteData: any = null;
    cargando: boolean = false;
    errorMessage: string = '';

    constructor(
        private reporteService: ReporteService,
        private cdr: ChangeDetectorRef
    ) {
        this.fechaSeleccionada = this.obtenerFechaLocalISO();
    }

    ngOnInit(): void {
        this.consultarReporte();
    }

    private obtenerFechaLocalISO(): string {
        const hoy = new Date();
        const year = hoy.getFullYear();
        const month = String(hoy.getMonth() + 1).padStart(2, '0');
        const day = String(hoy.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    consultarReporte(): void {
        if (!this.fechaSeleccionada) return;

        this.cargando = true;
        this.errorMessage = '';

        this.reporteService.getVentasDiarias(this.fechaSeleccionada).subscribe({
            next: (data) => {
                this.reporteData = this.normalizarReporte(data);
                this.cargando = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error al obtener reporte:', err);
                this.errorMessage = err?.error?.error || err?.error?.message ||
                    'No se pudo cargar el reporte o no tienes permisos de Administrador.';
                this.reporteData = null;
                this.cargando = false;
                this.cdr.detectChanges();
            }
        });
    }

    private normalizarReporte(data: any): any {
        const listaOriginal = Array.isArray(data)
            ? data
            : (data?.detalleComandas || data?.comandas || data?.detalle || []);

        const detalleComandas = listaOriginal.map((c: any) => {
            const totalCalculado = this.obtenerTotalComanda(c);
            return {
                idComanda: c?.idComanda ?? c?.id ?? '',
                idMesa: c?.idMesa ?? c?.mesa?.idMesa ?? c?.numeroMesa ?? '',
                estadoComanda: c?.estadoComanda ?? c?.estado ?? '',
                fechaCreacion: c?.fechaCreacion ?? c?.fechaHora ?? c?.fecha ?? '',
                totalComanda: totalCalculado
            };
        });

        const totalBackend = !Array.isArray(data)
            ? Number(data?.totalVentas ?? data?.totalRecaudado ?? data?.total ?? 0)
            : 0;

        const comandasPagadas = detalleComandas.filter((c: any) => {
            const estado = String(c.estadoComanda || '').toUpperCase();
            return estado === 'PAGADO' || estado === 'PAGADA';
        });

        const sumaPagadas = comandasPagadas.reduce(
            (acc: number, item: any) => acc + Number(item.totalComanda || 0),
            0
        );

        const totalVentas = totalBackend > 0 ? totalBackend : sumaPagadas;

        return {
            totalVentas,
            detalleComandas
        };
    }

    private obtenerTotalComanda(comanda: any): number {
        const rawTotal = comanda?.totalComanda ?? comanda?.total ?? comanda?.montoTotal ?? comanda?.subtotal;
        const numeroTotal = Number(rawTotal);
        if (!Number.isNaN(numeroTotal) && numeroTotal > 0) {
            return numeroTotal;
        }

        const detalles = comanda?.detalles || comanda?.detallesComanda || comanda?.items || [];
        if (Array.isArray(detalles) && detalles.length > 0) {
            return detalles.reduce((sum: number, det: any) => {
                const cantidad = Number(det?.cantidad ?? 1);
                const precio = Number(det?.precioUnitario ?? det?.precio ?? det?.producto?.precio ?? 0);
                return sum + (cantidad * precio);
            }, 0);
        }

        return 0;
    }

    private formatearFechaHora(fechaRaw: any): string {
        if (!fechaRaw) return '';
        const fecha = new Date(fechaRaw);
        if (Number.isNaN(fecha.getTime())) {
            return String(fechaRaw);
        }

        const dia = String(fecha.getDate()).padStart(2, '0');
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const anio = fecha.getFullYear();
        const horas = String(fecha.getHours()).padStart(2, '0');
        const minutos = String(fecha.getMinutes()).padStart(2, '0');
        const segundos = String(fecha.getSeconds()).padStart(2, '0');

        return `${dia}/${mes}/${anio} ${horas}:${minutos}:${segundos}`;
    }

    exportarCsv(): void {
        const detalle = this.reporteData?.detalleComandas || [];
        if (!Array.isArray(detalle) || detalle.length === 0) {
            this.errorMessage = 'No hay datos de comandas para exportar en la fecha seleccionada.';
            this.cdr.detectChanges();
            return;
        }

        const separador = ';';
        const escapar = (valor: unknown): string => {
            const texto = String(valor ?? '');
            return /[;"\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
        };

        const lineas: string[] = [
            'sep=;',
            ['REPORTE DE VENTAS DIARIAS - CHILI\'S POS', '', '', '', ''].map(escapar).join(separador),
            ['Fecha del reporte', this.fechaSeleccionada, '', '', ''].map(escapar).join(separador),
            ['Total comandas', detalle.length, '', '', ''].map(escapar).join(separador),
            '',
            ['ID Comanda', 'Mesa', 'Estado', 'Fecha y Hora', 'Total (S/.)'].map(escapar).join(separador)
        ];

        for (const c of detalle) {
            const monto = Number(c?.totalComanda ?? 0).toFixed(2);
            lineas.push([
                `#${c?.idComanda ?? ''}`,
                `Mesa ${c?.idMesa ?? ''}`,
                c?.estadoComanda ?? '',
                this.formatearFechaHora(c?.fechaCreacion),
                monto
            ].map(escapar).join(separador));
        }

        const totalDia = Number(this.reporteData?.totalVentas ?? 0).toFixed(2);
        lineas.push('');
        lineas.push(['TOTAL RECAUDADO EN EL DIA', '', '', '', totalDia].map(escapar).join(separador));

        const csvContent = lineas.join('\r\n');
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `reporte-ventas-${this.fechaSeleccionada}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    }
}