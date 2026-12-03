import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MenuApi } from '../../services/menu-api';
import { mensajeDeError } from '../../services/pedidos-api';
import { plato } from '../../models/plato';

@Component({
  selector: 'app-admin-platos',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './admin-platos.html',
  styleUrl: './admin-platos.css',
})
export class AdminPlatos {
  private menuApi = inject(MenuApi);

  lista = signal<plato[]>([]);
  error = signal('');
  cargando = signal(false);

  constructor() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');
    this.menuApi.listar().subscribe({
      next: (platos) => {
        this.lista.set(platos);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeDeError(err));
        this.cargando.set(false);
      },
    });
  }

  eliminar(p: plato) {
    if (!confirm(`¿Eliminar "${p.nombre}" de la carta?`)) return;

    this.error.set('');
    this.menuApi.eliminar(p.id).subscribe({
      next: () => {
        this.lista.update((l) => l.filter((x) => x.id !== p.id));
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeDeError(err));
      },
    });
  }
}
