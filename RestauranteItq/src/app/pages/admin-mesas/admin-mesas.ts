import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Mesa, MesasApi } from '../../services/mesas-api';
import { mensajeDeError } from '../../services/pedidos-api';
import { ToastService } from '../../services/toast';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-admin-mesas',
  imports: [FormsModule, RouterLink],
  templateUrl: './admin-mesas.html',
  styleUrl: './admin-mesas.css',
})
export class AdminMesas {
  private api = inject(MesasApi);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);
  auth = inject(Auth);

  mesas = signal<Mesa[]>([]);
  cargando = signal(false);
  guardando = signal(false);
  error = signal('');

  // Formulario crear / editar
  editandoId = signal<number | null>(null);
  numero = signal<number | null>(null);
  capacidad = signal<number>(4);

  // QR activo
  mesaQr = signal<Mesa | null>(null);
  qrUrl = signal<string | null>(null);
  cargandoQr = signal(false);

  mesasOrdenadas = computed(() => [...this.mesas()].sort((a, b) => a.numero - b.numero));

  constructor() {
    this.cargar();
    this.destroyRef.onDestroy(() => this.liberarQrUrl());
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');
    this.api.listar().subscribe({
      next: (lista) => {
        this.mesas.set(lista);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeDeError(err));
        this.cargando.set(false);
      },
    });
  }

  editar(m: Mesa) {
    this.editandoId.set(m.id);
    this.numero.set(m.numero);
    this.capacidad.set(m.capacidad);
    this.error.set('');
  }

  cancelarEdicion() {
    this.editandoId.set(null);
    this.numero.set(null);
    this.capacidad.set(4);
    this.error.set('');
  }

  guardar() {
    const num = Number(this.numero());
    const cap = Number(this.capacidad());

    if (!num || num <= 0) {
      this.error.set('El número de mesa debe ser mayor a 0.');
      return;
    }
    if (!cap || cap < 1 || cap > 20) {
      this.error.set('La capacidad debe estar entre 1 y 20 personas.');
      return;
    }

    this.guardando.set(true);
    this.error.set('');

    const id = this.editandoId();
    const peticion = id
      ? this.api.actualizar(id, { numero: num, capacidad: cap })
      : this.api.crear({ numero: num, capacidad: cap });

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.toast.exito(id ? `Mesa ${num} actualizada.` : `Mesa ${num} creada.`);
        this.cancelarEdicion();
        this.cargar();
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.error.set(mensajeDeError(err));
      },
    });
  }

  eliminar(m: Mesa) {
    if (!confirm(`¿Eliminar la Mesa ${m.numero}?`)) return;
    this.error.set('');

    this.api.eliminar(m.id).subscribe({
      next: () => {
        if (this.mesaQr()?.id === m.id) this.cerrarQr();
        if (this.editandoId() === m.id) this.cancelarEdicion();
        this.toast.mostrar(`Mesa ${m.numero} eliminada.`, 'info');
        this.cargar();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeDeError(err));
      },
    });
  }

  verQr(m: Mesa) {
    this.mesaQr.set(m);
    this.cargandoQr.set(true);
    this.error.set('');
    this.liberarQrUrl();

    this.api.obtenerQr(m.id).subscribe({
      next: (blob) => {
        this.qrUrl.set(URL.createObjectURL(blob));
        this.cargandoQr.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.cargandoQr.set(false);
        this.mesaQr.set(null);
        this.error.set(mensajeDeError(err));
      },
    });
  }

  descargarQr() {
    const url = this.qrUrl();
    const mesa = this.mesaQr();
    if (!url || !mesa) return;

    const a = document.createElement('a');
    a.href = url;
    a.download = `savia-migaja-mesa-${mesa.numero}.png`;
    a.click();
    this.toast.exito(`QR de la Mesa ${mesa.numero} descargado.`);
  }

  imprimirQr() {
    window.print();
  }

  cerrarQr() {
    this.mesaQr.set(null);
    this.liberarQrUrl();
  }

  urlDestinoQr(numero: number): string {
    return `${window.location.origin}/menu?mesa=${numero}`;
  }

  private liberarQrUrl() {
    const actual = this.qrUrl();
    if (actual) {
      URL.revokeObjectURL(actual);
      this.qrUrl.set(null);
    }
  }
}
