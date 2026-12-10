import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ItemCarrito } from '../models/carrito';
import { plato } from '../models/plato';

@Injectable({ providedIn: 'root' })
export class Carrito {
  private esNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  // Lo que hay en el carrito. Arranca con lo guardado en localStorage del navegador.
  items = signal<ItemCarrito[]>(this.leerCarrito());
  // La mesa del QR (null = todavía no escaneó)
  mesa = signal<number | null>(this.leerMesa());

  // Se recalculan solos cuando cambia items
  cantidad = computed(() => this.items().reduce((suma, i) => suma + i.cantidad, 0));
  total = computed(() => this.items().reduce((suma, i) => suma + i.plato.precio * i.cantidad, 0));

  constructor() {
    // Cada vez que cambia items, se guarda en localStorage (junto a token/usuario)
    effect(() => {
      if (this.esNavegador) {
        localStorage.setItem('carrito', JSON.stringify(this.items()));
      }
    });
  }

  private leerCarrito(): ItemCarrito[] {
    if (!this.esNavegador) return [];
    try {
      const guardado = JSON.parse(localStorage.getItem('carrito') ?? '[]');
      return Array.isArray(guardado) ? guardado : [];
    } catch {
      return [];
    }
  }

  private leerMesa(): number | null {
    if (!this.esNavegador) return null;
    const guardada = Number(localStorage.getItem('mesa'));
    return guardada > 0 ? guardada : null;
  }

  ponerMesa(numero: number) {
    this.mesa.set(numero);
    if (this.esNavegador) {
      localStorage.setItem('mesa', String(numero));
    }
  }

  agregar(p: plato) {
    this.items.update((lista) => {
      const yaEsta = lista.find((i) => i.plato.id === p.id);
      return yaEsta
        ? lista.map((i) => (i.plato.id === p.id ? { ...i, cantidad: i.cantidad + 1 } : i))
        : [...lista, { plato: p, cantidad: 1 }];
    });
  }

  // delta = +1 o -1. Si llega a 0, la fila desaparece.
  cambiar(id: number, delta: number) {
    this.items.update((lista) =>
      lista
        .map((i) => (i.plato.id === id ? { ...i, cantidad: i.cantidad + delta } : i))
        .filter((i) => i.cantidad > 0),
    );
  }

  quitar(id: number) {
    this.items.update((lista) => lista.filter((i) => i.plato.id !== id));
  }

  vaciar() {
    this.items.set([]);
  }

  cantidadDe(id: number): number {
    return this.items().find((i) => i.plato.id === id)?.cantidad ?? 0;
  }
}
