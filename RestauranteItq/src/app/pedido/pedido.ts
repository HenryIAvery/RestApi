import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Carrito } from '../services/carrito';
import { PedidosApi, mensajeDeError } from '../services/pedidos-api';
import { ToastService } from '../services/toast';
import { CrearPedidoRequest, Pedido as PedidoDto } from '../models/pedido';

const CLAVE_ULTIMO_PEDIDO = 'savia_ultimo_pedido';

export interface PasoSeguimiento {
  clave: string;
  titulo: string;
  detalle: string;
}

const PASOS_PEDIDO: PasoSeguimiento[] = [
  { clave: 'Pendiente', titulo: 'Recibido', detalle: 'Esperando confirmación del mesero' },
  { clave: 'Confirmado', titulo: 'Confirmado', detalle: 'Tu pedido ya pasó a cocina' },
  { clave: 'EnPreparacion', titulo: 'En cocina', detalle: 'Preparando tus platillos' },
  { clave: 'Listo', titulo: '¡Listo!', detalle: 'En camino a tu mesa' },
  { clave: 'Entregado', titulo: 'Entregado', detalle: '¡Buen provecho en Savia Migaja!' },
];

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-pedido',
  styleUrl: './pedido.css',
  templateUrl: './pedido.html',
})
export class Pedido {
  carrito = inject(Carrito);
  private pedidosApi = inject(PedidosApi);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  readonly pasos = PASOS_PEDIDO;

  observacion = signal('');
  enviando = signal(false);
  error = signal('');
  actualizandoEstado = signal(false);
  avisoSeguimiento = signal('');
  mostrarSeguimiento = signal(false);

  pedidoEnviado = signal<PedidoDto | null>(this.leerUltimoPedido());

  indicePasoActual = computed(() => {
    const estado = this.pedidoEnviado()?.estado ?? 'Pendiente';
    const idx = this.pasos.findIndex((p) => p.clave.toLowerCase() === estado.toLowerCase());
    return idx >= 0 ? idx : 0;
  });

  pasoActual = computed(() => this.pasos[this.indicePasoActual()] ?? this.pasos[0]);

  porcentajeProgreso = computed(() => {
    const totalTramos = this.pasos.length - 1;
    return Math.round((this.indicePasoActual() / totalTramos) * 100);
  });

  private intervaloId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    const activo = this.pedidoEnviado();
    if (activo && this.carrito.items().length === 0) {
      this.mostrarSeguimiento.set(true);
    }
    if (activo && activo.estado !== 'Entregado') {
      this.iniciarSeguimiento();
    }

    this.destroyRef.onDestroy(() => this.detenerSeguimiento());
  }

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
    this.avisoSeguimiento.set('');

    this.pedidosApi.crear(payload).subscribe({
      next: (res) => {
        this.pedidoEnviado.set(res);
        this.guardarUltimoPedido(res);
        this.mostrarSeguimiento.set(true);
        this.carrito.vaciar();
        this.observacion.set('');
        this.enviando.set(false);
        this.toast.exito(`¡Pedido #${res.id} enviado a cocina!`);
        this.iniciarSeguimiento();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeDeError(err));
        this.enviando.set(false);
      },
    });
  }

  refrescarEstado(silencioso = false) {
    const actual = this.pedidoEnviado();
    if (!actual) return;

    if (!silencioso) this.actualizandoEstado.set(true);

    this.pedidosApi.estado(actual.id).subscribe({
      next: (actualizado) => {
        const cambio = actualizado.estado !== actual.estado;
        this.pedidoEnviado.set(actualizado);
        this.guardarUltimoPedido(actualizado);
        this.avisoSeguimiento.set('');
        this.actualizandoEstado.set(false);

        if (cambio) {
          const paso = this.pasos.find(
            (p) => p.clave.toLowerCase() === actualizado.estado.toLowerCase(),
          );
          this.toast.exito(
            `Pedido #${actualizado.id}: ${paso ? paso.titulo : actualizado.estado}`,
          );
        }

        if (actualizado.estado === 'Entregado') {
          this.detenerSeguimiento();
        }
      },
      error: (err: HttpErrorResponse) => {
        this.actualizandoEstado.set(false);
        if (err.status === 404) {
          this.avisoSeguimiento.set(
            'Seguimiento automático pendiente de publicar el endpoint /estado en la API.',
          );
          this.detenerSeguimiento();
        } else if (!silencioso) {
          this.avisoSeguimiento.set('No se pudo consultar el estado ahora. Intenta de nuevo.');
        }
      },
    });
  }

  cerrarSeguimiento() {
    this.detenerSeguimiento();
    this.pedidoEnviado.set(null);
    this.mostrarSeguimiento.set(false);
    this.avisoSeguimiento.set('');
    this.borrarUltimoPedido();
  }

  private iniciarSeguimiento() {
    this.detenerSeguimiento();
    this.refrescarEstado(true);
    this.intervaloId = setInterval(() => {
      if (this.pedidoEnviado()?.estado === 'Entregado') {
        this.detenerSeguimiento();
        return;
      }
      this.refrescarEstado(true);
    }, 8000);
  }

  private detenerSeguimiento() {
    if (this.intervaloId !== null) {
      clearInterval(this.intervaloId);
      this.intervaloId = null;
    }
  }

  private leerUltimoPedido(): PedidoDto | null {
    try {
      const raw = localStorage.getItem(CLAVE_ULTIMO_PEDIDO);
      return raw ? (JSON.parse(raw) as PedidoDto) : null;
    } catch {
      return null;
    }
  }

  private guardarUltimoPedido(p: PedidoDto) {
    try {
      localStorage.setItem(CLAVE_ULTIMO_PEDIDO, JSON.stringify(p));
    } catch {
      // Ignora restricciones de almacenamiento privado
    }
  }

  private borrarUltimoPedido() {
    try {
      localStorage.removeItem(CLAVE_ULTIMO_PEDIDO);
    } catch {
      // Ignora restricciones de almacenamiento privado
    }
  }
}
