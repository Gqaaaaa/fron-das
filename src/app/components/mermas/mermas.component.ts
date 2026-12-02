import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { InventarioService } from '../../shared/services/inventario.service';
import { AuthService } from '../../shared/services/auth.service';
import { Insumo, MovimientoInventario } from '../../shared/entities/inventario.entity';

@Component({
    selector: 'app-mermas',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './mermas.component.html',
    styleUrls: ['./mermas.component.css']
})
export class MermasComponent implements OnInit {
    insumos: Insumo[] = [];
    movimientos: MovimientoInventario[] = [];
    insumoSeleccionado: Insumo | null = null;

    cantidadEntrada: number | null = null;
    motivoEntrada = '';

    cantidadMerma: number | null = null;
    motivoMerma = '';

    cargandoInsumos = false;
    cargandoMovimientos = false;
    guardandoEntrada = false;
    guardandoMerma = false;
    mensajeError = '';
    mensajeExito = '';

    rolActual = '';

    constructor(
        private inventarioService: InventarioService,
        private authService: AuthService,
        private cdr: ChangeDetectorRef
    ) {
        const rolSesion = this.authService.getUserRole() || localStorage.getItem('rol') || '';
        this.rolActual = rolSesion.toUpperCase();
    }

    ngOnInit(): void {
        this.cargarInsumos();
    }

    get esAdmin(): boolean {
        return this.rolActual === 'ADMIN';
    }

    get esCocina(): boolean {
        return this.rolActual === 'COCINA';
    }

    get puedeGestionarMermas(): boolean {
        return this.esAdmin || this.esCocina;
    }

    cargarInsumos(): void {
        this.cargandoInsumos = true;
        this.mensajeError = '';
        this.cdr.detectChanges();

        this.inventarioService.listarInsumos()
            .pipe(finalize(() => {
                this.cargandoInsumos = false;
                this.cdr.detectChanges();
            }))
            .subscribe({
                next: (data) => {
                    this.insumos = Array.isArray(data) ? data : [];

                    if (this.insumoSeleccionado) {
                        this.insumoSeleccionado =
                            this.insumos.find(i => i.idInsumo === this.insumoSeleccionado!.idInsumo) || null;
                    }
                    this.cdr.detectChanges();
                },
                error: (err) => {
                    this.mensajeError = err?.error?.error || 'No se pudieron cargar los insumos.';
                    this.cdr.detectChanges();
                }
            });
    }

    seleccionarInsumo(insumo: Insumo): void {
        this.insumoSeleccionado = insumo;
        this.mensajeError = '';
        this.mensajeExito = '';
        this.cargarMovimientos(insumo.idInsumo);
        this.cdr.detectChanges();
    }

    cargarMovimientos(idInsumo: number): void {
        if (!this.puedeGestionarMermas) {
            this.movimientos = [];
            this.cdr.detectChanges();
            return;
        }

        this.cargandoMovimientos = true;
        this.cdr.detectChanges();

        this.inventarioService.listarMovimientos(idInsumo)
            .pipe(finalize(() => {
                this.cargandoMovimientos = false;
                this.cdr.detectChanges();
            }))
            .subscribe({
                next: (data) => {
                    this.movimientos = Array.isArray(data) ? data : [];
                    this.cdr.detectChanges();
                },
                error: (err) => {
                    this.mensajeError = err?.error?.error || 'No se pudo cargar el historial de movimientos.';
                    this.cdr.detectChanges();
                }
            });
    }

    registrarEntrada(): void {
        if (!this.esAdmin || !this.insumoSeleccionado) return;

        if (!this.cantidadEntrada || this.cantidadEntrada <= 0) {
            this.mensajeError = 'Ingresa una cantidad de entrada mayor a cero.';
            this.cdr.detectChanges();
            return;
        }

        this.guardandoEntrada = true;
        this.mensajeError = '';
        this.mensajeExito = '';
        this.cdr.detectChanges();

        const idInsumo = this.insumoSeleccionado.idInsumo;

        this.inventarioService.registrarEntrada(idInsumo, {
            cantidad: this.cantidadEntrada,
            motivo: this.motivoEntrada.trim() || undefined
        })
            .pipe(finalize(() => {
                this.guardandoEntrada = false;
                this.cdr.detectChanges();
            }))
            .subscribe({
                next: () => {
                    this.cantidadEntrada = null;
                    this.motivoEntrada = '';
                    this.mensajeExito = 'Entrada de stock registrada correctamente.';
                    this.cargarInsumos();
                    this.cargarMovimientos(idInsumo);
                    this.cdr.detectChanges();
                },
                error: (err) => {
                    this.mensajeError = err?.error?.error || 'Error al registrar la entrada.';
                    this.cdr.detectChanges();
                }
            });
    }

    registrarMerma(): void {
        if (!this.puedeGestionarMermas || !this.insumoSeleccionado) return;

        if (!this.cantidadMerma || this.cantidadMerma <= 0) {
            this.mensajeError = 'Ingresa una cantidad de merma mayor a cero.';
            this.cdr.detectChanges();
            return;
        }

        this.guardandoMerma = true;
        this.mensajeError = '';
        this.mensajeExito = '';
        this.cdr.detectChanges();

        const idInsumo = this.insumoSeleccionado.idInsumo;

        this.inventarioService.registrarMerma(idInsumo, {
            cantidad: this.cantidadMerma,
            motivo: this.motivoMerma.trim() || undefined
        })
            .pipe(finalize(() => {
                this.guardandoMerma = false;
                this.cdr.detectChanges();
            }))
            .subscribe({
                next: () => {
                    this.cantidadMerma = null;
                    this.motivoMerma = '';
                    this.mensajeExito = 'Merma registrada y stock descontado correctamente.';
                    this.cargarInsumos();
                    this.cargarMovimientos(idInsumo);
                    this.cdr.detectChanges();
                },
                error: (err) => {
                    this.mensajeError = err?.error?.error || 'Error al registrar la merma.';
                    this.cdr.detectChanges();
                }
            });
    }

    esStockBajo(insumo: Insumo): boolean {
        return Number(insumo.stockActual) <= Number(insumo.stockMinimo);
    }
}