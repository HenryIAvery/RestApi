import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MenuApi } from '../services/menu-api';
import { CategoriasApi } from '../services/categorias-api';
import { Carrito } from '../services/carrito';
import { ToastService } from '../services/toast';
import { plato } from '../models/plato';

export type OrdenCarta = 'defecto' | 'precio-asc' | 'precio-desc' | 'nombre';

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

@Component({
  imports: [RouterLink, CurrencyPipe],
  selector: 'app-carta-p',
  styleUrl: './carta-p.css',
  templateUrl: './carta-p.html',
})
export class CartaP {
  private menuApi = inject(MenuApi);
  private categoriasApi = inject(CategoriasApi);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  carrito = inject(Carrito);

  platos = toSignal(this.menuApi.platos(), { initialValue: [] });
  categorias = toSignal(this.categoriasApi.categorias(), { initialValue: [] });

  busqueda = signal('');
  categoriaSeleccionada = signal<number | null>(null);
  orden = signal<OrdenCarta>('defecto');

  hayFiltrosActivos = computed(
    () =>
      this.busqueda().trim().length > 0 ||
      this.categoriaSeleccionada() !== null ||
      this.orden() !== 'defecto',
  );

  platosFiltrados = computed(() => {
    const lista = this.platos();
    const catId = this.categoriaSeleccionada();
    const q = normalizar(this.busqueda().trim());
    const ord = this.orden();

    const filtrados = lista.filter((p) => {
      if (catId !== null && p.categoriaId !== catId) return false;
      if (!q) return true;
      const texto = normalizar(`${p.nombre} ${p.descripcion ?? ''} ${p.categoria ?? ''}`);
      return texto.includes(q);
    });

    if (ord === 'precio-asc') {
      return [...filtrados].sort((a, b) => a.precio - b.precio);
    }
    if (ord === 'precio-desc') {
      return [...filtrados].sort((a, b) => b.precio - a.precio);
    }
    if (ord === 'nombre') {
      return [...filtrados].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    }
    return filtrados;
  });

  constructor() {
    const mesa = Number(this.route.snapshot.queryParamMap.get('mesa'));
    if (mesa > 0) {
      this.carrito.ponerMesa(mesa);
    }

    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = params.get('categoriaId');
      this.categoriaSeleccionada.set(id ? Number(id) : null);
    });
  }

  seleccionarCategoria(id: number | null) {
    this.categoriaSeleccionada.set(id);
  }

  limpiarFiltros() {
    this.busqueda.set('');
    this.categoriaSeleccionada.set(null);
    this.orden.set('defecto');
  }

  agregarPlato(p: plato) {
    this.carrito.agregar(p);
    this.toast.exito(`Agregado: ${p.nombre}`);
  }

  vaciarCarrito() {
    this.carrito.vaciar();
    this.toast.mostrar('Carrito vaciado.', 'info');
  }
}
