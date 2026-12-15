import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../config/api';
import { Usuario } from '../models/auth';

export type RolPersonal = 'Administrador' | 'Mesero' | 'Cocina';

export interface RegistroUsuarioRequest {
  nombre: string;
  correo: string;
  password: string;
  rol: RolPersonal;
}

@Injectable({ providedIn: 'root' })
export class UsuariosApi {
  private http = inject(HttpClient);
  private url = `${API_URL}/usuarios`;

  listar() {
    return this.http.get<Usuario[]>(this.url);
  }

  registrar(req: RegistroUsuarioRequest) {
    return this.http.post<Usuario>(this.url, req);
  }
}
