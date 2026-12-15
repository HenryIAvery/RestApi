import { Injectable, signal } from '@angular/core';

export type ToastTipo = 'exito' | 'error' | 'info';

export interface ToastMensaje {
  id: number;
  texto: string;
  tipo: ToastTipo;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  mensajes = signal<ToastMensaje[]>([]);

  mostrar(texto: string, tipo: ToastTipo = 'info', duracionMs = 3000) {
    const id = ++this.seq;
    this.mensajes.update((lista) => [...lista, { id, texto, tipo }]);
    setTimeout(() => this.cerrar(id), duracionMs);
  }

  exito(texto: string) {
    this.mostrar(texto, 'exito', 2800);
  }

  error(texto: string) {
    this.mostrar(texto, 'error', 4200);
  }

  cerrar(id: number) {
    this.mensajes.update((lista) => lista.filter((m) => m.id !== id));
  }
}
