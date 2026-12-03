import { Component, DestroyRef, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Auth } from '../../services/auth';
import { PedidosApi, mensajeDeError } from '../../services/pedidos-api';
import { Pedido } from '../../models/pedido';

@Component({
  selector: 'app-cocina',
  imports: [],
  templateUrl: './cocina.html',
  styleUrl: './cocina.css',
})
export class Cocina {
  private pedidosApi = inject(PedidosApi);
  auth = inject(Auth);

  lista = signal<Pedido[]>([]);
  error = signal('');
  cargando = signal(false);

  porPreparar = computed(() => this.lista().filter((p) => p.estado === 'Confirmado'));
  enPreparacion = computed(() => this.lista().filter((p) => p.estado === 'EnPreparacion'));

  constructor() {
    this.cargar();

    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const id = setInterval(() => this.cargar(), 10000);
      inject(DestroyRef).onDestroy(() => clearInterval(id));
    }
  }

  cargar() {
    this.cargando.set(true);
    this.pedidosApi.activos().subscribe({
      next: (pedidos) => {
        this.lista.set(pedidos);
        this.error.set('');
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeDeError(err));
        this.cargando.set(false);
      },
    });
  }

  avanzar(p: Pedido) {
    this.pedidosApi.avanzar(p.id).subscribe({
      next: () => this.cargar(),
      error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
    });
  }
}
