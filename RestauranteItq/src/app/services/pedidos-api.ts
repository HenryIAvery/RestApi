import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Pedido } from '../models/pedido';

@Injectable({ providedIn: 'root' })
export class PedidosApi {
  private http = inject(HttpClient);
  private url = 'http://localhost:5260/pedidos';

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
  if (err.status === 403) return 'Tu rol no puede realizar esta acción.';
  if (err.status === 404) return 'No se encontró el recurso solicitado.';
  return 'No se pudo completar la acción.';
}
