import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PrediccionRequest {
  producto?: string;
  fecha: string;
  es_festivo: boolean;
  evento_local: boolean;
  reservas_previas: number;
}

export interface PrediccionResponse {
  producto: string;
  fecha: string;
  dia_semana: number;
  cantidad_estimada: number;
}

@Injectable({
  providedIn: 'root'
})
export class PrediccionService {
  private http = inject(HttpClient);
  private apiUrl = 'https://das-backend-poss.onrender.com/api/predicciones';

  predecirProducto(datos: PrediccionRequest): Observable<PrediccionResponse> {
    return this.http.post<PrediccionResponse>(this.apiUrl, datos);
  }

  predecirTodaLaCarta(datos: PrediccionRequest): Observable<PrediccionResponse[]> {
    return this.http.post<PrediccionResponse[]>(`${this.apiUrl}/dia`, datos);
  }
}