import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ReporteService {
    // Ajusta la URL base según el puerto o entorno de tu backend
    private apiUrl = 'https://das-backend-poss.onrender.com/api/reportes';

    constructor(private http: HttpClient) { }

    // Método para obtener el reporte enviando la fecha (formato YYYY-MM-DD)
    getVentasDiarias(fecha: string): Observable<any> {
        const params = new HttpParams().set('fecha', fecha);
        return this.http.get(`${this.apiUrl}/ventas-diarias`, { params });
    }
}