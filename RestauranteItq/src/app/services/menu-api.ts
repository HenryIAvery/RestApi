import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { plato } from '../models/plato';
import { mensajeDeError as formatearError } from './pedidos-api';
import { API_URL } from '../config/api';

@Injectable({ providedIn: 'root' })
export class MenuApi {
  private http = inject(HttpClient);
  private url = `${API_URL}/platos`;

  platos() {
    return this.http.get<plato[]>(this.url);
  }

  listar() {
    return this.http.get<plato[]>(this.url);
  }

  obtener(id: number) {
    return this.http.get<plato>(`${this.url}/${id}`);
  }

  // SoloAdmin: el interceptor pone el token
  crear(p: Omit<plato, 'id' | 'categoria'>) {
    return this.http.post<plato>(this.url, p);
  }

  actualizar(id: number, p: Omit<plato, 'id' | 'categoria'>) {
    return this.http.put<plato>(`${this.url}/${id}`, { ...p, id });
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  mensajeDeError(err: HttpErrorResponse): string {
    return formatearError(err);
  }
}
