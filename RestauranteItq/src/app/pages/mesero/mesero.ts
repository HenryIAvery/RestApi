import { Component, DestroyRef, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Auth } from '../../services/auth';
import { PedidosApi, mensajeDeError } from '../../services/pedidos-api';
import { Pedido } from '../../models/pedido';

@Component({
  selector: 'app-mesero',
  imports: [CurrencyPipe],
  templateUrl: './mesero.html',
  styleUrl: '../cocina/cocina.css',
})
export class Mesero {
  private pedidosApi = inject(PedidosApi);
  auth = inject(Auth);

  lista = signal<Pedido[]>([]);
  error = signal('');
  cargando = signal(false);
  hayPedidoNuevo = signal(false);
  private pendientesAnteriores: number | null = null;

  porConfirmar = computed(() => this.lista().filter((p) => p.estado === 'Pendiente'));
  listos = computed(() => this.lista().filter((p) => p.estado === 'Listo'));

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
        const pendientesActuales = pedidos.filter((p) => p.estado === 'Pendiente').length;
        if (this.pendientesAnteriores !== null && pendientesActuales > this.pendientesAnteriores) {
          this.hayPedidoNuevo.set(true);
        }
        this.pendientesAnteriores = pendientesActuales;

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

  cerrarAviso() {
    this.hayPedidoNuevo.set(false);
  }

  avanzar(p: Pedido) {
    this.hayPedidoNuevo.set(false);
    this.pedidosApi.avanzar(p.id).subscribe({
      next: () => this.cargar(),
      error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
    });
  }
}
