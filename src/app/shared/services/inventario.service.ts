import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
    Insumo,
    EntradaStockRequest,
    MovimientoInventario
} from '../entities/inventario.entity';

@Injectable({
    providedIn: 'root'
})
export class InventarioService {
    private readonly baseUrl = 'https://das-backend-poss.onrender.com/api/inventario';

    constructor(private http: HttpClient) { }

    listarInsumos(): Observable<Insumo[]> {
        return this.http.get<Insumo[]>(`${this.baseUrl}/insumos`);
    }

    registrarEntrada(idInsumo: number, payload: EntradaStockRequest): Observable<Insumo> {
        return this.http.post<Insumo>(`${this.baseUrl}/insumos/${idInsumo}/entrada`, payload);
    }

    registrarMerma(idInsumo: number, payload: EntradaStockRequest): Observable<Insumo> {
        return this.http.post<Insumo>(`${this.baseUrl}/insumos/${idInsumo}/merma`, payload);
    }

    listarMovimientos(idInsumo: number): Observable<MovimientoInventario[]> {
        return this.http.get<MovimientoInventario[]>(`${this.baseUrl}/insumos/${idInsumo}/movimientos`);
    }
}