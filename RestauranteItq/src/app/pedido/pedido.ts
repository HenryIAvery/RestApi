import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Carrito } from '../services/carrito';
import { PedidosApi, mensajeDeError } from '../services/pedidos-api';
import { CrearPedidoRequest, Pedido as PedidoDto } from '../models/pedido';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-pedido',
  styleUrl: './pedido.css',
  templateUrl: './pedido.html',
})
export class Pedido {
  carrito = inject(Carrito);
  private pedidosApi = inject(PedidosApi);

  observacion = signal('');
  enviando = signal(false);
  error = signal('');
  pedidoEnviado = signal<PedidoDto | null>(null);

  enviarPedido() {
    if (this.carrito.items().length === 0) return;

    const mesa = this.carrito.mesa();
    if (!mesa) {
      this.error.set('Escanea el QR de tu mesa para enviar el pedido.');
      return;
    }

    const payload: CrearPedidoRequest = {
      mesaNumero: mesa,
      observacion: this.observacion().trim() || null,
      items: this.carrito.items().map((i) => ({
        platoId: i.plato.id,
        cantidad: i.cantidad,
      })),
    };

    this.enviando.set(true);
    this.error.set('');

    this.pedidosApi.crear(payload).subscribe({
      next: (res) => {
        this.pedidoEnviado.set(res);
        this.carrito.vaciar();
        this.observacion.set('');
        this.enviando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeDeError(err));
        this.enviando.set(false);
      },
    });
  }
}
