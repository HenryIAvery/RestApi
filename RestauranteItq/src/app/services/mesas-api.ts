import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../config/api';

export interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
}

export type MesaPayload = Omit<Mesa, 'id'>;

@Injectable({ providedIn: 'root' })
export class MesasApi {
  private http = inject(HttpClient);
  private url = `${API_URL}/mesas`;

  listar() {
    return this.http.get<Mesa[]>(this.url);
  }

  crear(mesa: MesaPayload) {
    return this.http.post<Mesa>(this.url, mesa);
  }

  actualizar(id: number, mesa: MesaPayload) {
    return this.http.put<Mesa>(`${this.url}/${id}`, { ...mesa, id });
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  obtenerQr(id: number) {
    const urlMenu = `${window.location.origin}/menu`;
    return this.http.get(`${this.url}/${id}/qr`, {
      params: { urlMenu },
      responseType: 'blob',
    });
  }
}
