import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { CrearPedidoRequest, Pedido } from '../models/pedido';
import { API_URL } from '../config/api';

@Injectable({ providedIn: 'root' })
export class PedidosApi {
  private http = inject(HttpClient);
  private url = `${API_URL}/pedidos`;

  crear(req: CrearPedidoRequest) {
    return this.http.post<Pedido>(this.url, req);
  }

  estado(id: number) {
    return this.http.get<Pedido>(`${this.url}/${id}/estado`);
  }

  activos() {
    return this.http.get<Pedido[]>(`${this.url}/activos`);
  }

  avanzar(id: number) {
    return this.http.patch<Pedido>(`${this.url}/${id}/avanzar`, {});
  }
}

export function mensajeDeError(err: HttpErrorResponse): string {
  if (err.status === 0) return 'No hay conexión con la API.';
  if (err.status === 401) return 'Debes iniciar sesión para continuar.';
  if (typeof err.error === 'string' && err.error) return err.error;
  const mensajeApi = err.error?.mensaje ?? err.error?.error ?? err.error?.detail;
  if (mensajeApi) return mensajeApi;
  if (err.status === 400) return 'Los datos enviados no son válidos.';
  if (err.status === 403) return 'Tu rol no puede realizar esta acción.';
  if (err.status === 404) return 'No se encontró el recurso solicitado.';
  if (err.status === 409) return 'Esta acción no está permitida en el estado actual.';
  return `Error inesperado (${err.status}).`;
}
