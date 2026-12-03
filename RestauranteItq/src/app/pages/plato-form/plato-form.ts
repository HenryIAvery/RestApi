import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MenuApi } from '../../services/menu-api';
import { CategoriasApi } from '../../services/categorias-api';
import { mensajeDeError } from '../../services/pedidos-api';
import { categorias } from '../../models/categorias';

@Component({
  selector: 'app-plato-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './plato-form.html',
  styleUrl: './plato-form.css',
})
export class PlatoForm implements OnInit {
  private fb = inject(FormBuilder);
  private menuApi = inject(MenuApi);
  private categoriasApi = inject(CategoriasApi);
  private router = inject(Router);

  // null = crear · número = editar (viene de /admin/platos/:id)
  id: number | null =
    Number(inject(ActivatedRoute).snapshot.paramMap.get('id')) || null;

  categorias = signal<categorias[]>([]);
  error = signal('');
  guardando = signal(false);

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: ['', [Validators.maxLength(250)]],
    precio: [0, [Validators.required, Validators.min(0.01)]],
    categoriaId: [1, [Validators.required, Validators.min(1)]],
    disponible: [true],
  });

  ngOnInit() {
    this.categoriasApi.categorias().subscribe({
      next: (lista) => {
        this.categorias.set(lista);
        if (!this.id && lista.length > 0) {
          this.form.patchValue({ categoriaId: lista[0].id });
        }
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeDeError(err));
      },
    });

    if (this.id) {
      this.menuApi.obtener(this.id).subscribe({
        next: (p) => {
          this.form.patchValue({
            nombre: p.nombre,
            descripcion: p.descripcion ?? '',
            precio: p.precio,
            categoriaId: p.categoriaId,
            disponible: p.disponible,
          });
        },
        error: (err: HttpErrorResponse) => {
          this.error.set(mensajeDeError(err));
        },
      });
    }
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.error.set('');

    const datos = this.form.getRawValue();
    const peticion$: Observable<unknown> = this.id
      ? this.menuApi.actualizar(this.id, datos)
      : this.menuApi.crear(datos);

    peticion$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.router.navigate(['/admin/platos']);
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.error.set(mensajeDeError(err));
      },
    });
  }
}
