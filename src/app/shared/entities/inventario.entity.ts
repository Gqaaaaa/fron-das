export interface Insumo {
    idInsumo: number;
    nombre: string;
    unidadMedida: string;
    stockActual: number;
    stockMinimo: number;
    activo: boolean;
}

export interface EntradaStockRequest {
    cantidad: number;
    motivo?: string;
}

export interface MovimientoInventario {
    idMovimiento: number;
    idInsumo: number;
    nombreInsumo: string;
    usuario: string;
    tipoMovimiento: 'ENTRADA' | 'SALIDA' | 'MERMA' | string;
    cantidad: number;
    stockAnterior: number;
    stockNuevo: number;
    motivo: string;
    fechaMovimiento: string;
}