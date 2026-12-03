import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { plato } from '../models/plato';

@Injectable({ providedIn: 'root' })
export class MenuApi {
  private http = inject(HttpClient);
  private url = 'http://localhost:5260/platos';

  platos() {
    return this.http.get<plato[]>(this.url);
  }

  listar() { return this.http.get<plato[]>(this.url); }

  obtener(id: number) { return this.http.get<plato>(`${this.url}/${id}`); }

 

  // SoloAdmin: el interceptor pone el token
  crear(p: Omit<plato, 'id' | 'categoria'>) {
    return this.http.post<plato>(this.url, p);
  }

  actualizar(id: number, p: Omit<plato, 'id' | 'categoria'>) {
    return this.http.put<void>(`${this.url}/${id}`, { ...p, id });
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
