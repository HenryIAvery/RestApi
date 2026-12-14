import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { LoginRespuesta, Usuario } from '../models/auth';
import { API_URL } from '../config/api';

@Injectable({ providedIn: 'root' })
export class Auth {
  private http = inject(HttpClient);
  private url = `${API_URL}/auth`;

  // Quién inició sesión (null = nadie). Se lee al abrir la app solo si sigue vigente.
  usuario = signal<Usuario | null>(this.leerUsuario());
  rol = computed(() => this.usuario()?.rol ?? '');

  tieneRol(...roles: string[]): boolean {
    return this.estaLogueado() && roles.includes(this.rol());
  }

  inicio(): string {
    switch (this.rol()) {
      case 'Mesero':
        return '/mesero';
      case 'Cocina':
        return '/cocina';
      default:
        return '/panel';
    }
  }

  private leerUsuario(): Usuario | null {
    if (!this.estaLogueado()) return null;
    try {
      return JSON.parse(localStorage.getItem('usuario') ?? 'null');
    } catch {
      return null;
    }
  }

  login(correo: string, password: string) {
    return this.http
      .post<LoginRespuesta>(this.url + '/login', { correo, password })
      .pipe(tap((r) => this.guardar(r)));
  }

  private guardar(r: LoginRespuesta) {
    localStorage.setItem('token', r.token);
    localStorage.setItem('expira', r.expira);
    localStorage.setItem('usuario', JSON.stringify(r.usuario));
    this.usuario.set(r.usuario);
  }

  token() {
    return localStorage.getItem('token');
  }

  estaLogueado() {
    const expira = localStorage.getItem('expira');
    return !!this.token() && !!expira && new Date(expira) > new Date();
  }

  salir() {
    localStorage.removeItem('token');
    localStorage.removeItem('expira');
    localStorage.removeItem('usuario');
    this.usuario.set(null);
  }
}
