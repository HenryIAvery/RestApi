import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Usuario } from '../../models/auth';
import { RolPersonal, UsuariosApi } from '../../services/usuarios-api';
import { mensajeDeError } from '../../services/pedidos-api';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-admin-usuarios',
  imports: [FormsModule],
  templateUrl: './admin-usuarios.html',
  styleUrl: './admin-usuarios.css',
})
export class AdminUsuarios {
  private api = inject(UsuariosApi);
  private toast = inject(ToastService);

  readonly roles: RolPersonal[] = ['Mesero', 'Cocina', 'Administrador'];

  usuarios = signal<Usuario[]>([]);
  cargando = signal(false);
  guardando = signal(false);
  error = signal('');
  filtroRol = signal<'Todos' | RolPersonal>('Todos');

  // Formulario nuevo usuario
  nombre = signal('');
  correo = signal('');
  password = signal('');
  rol = signal<RolPersonal>('Mesero');
  mostrarPassword = signal(false);

  usuariosFiltrados = computed(() => {
    const f = this.filtroRol();
    const lista = this.usuarios();
    return f === 'Todos' ? lista : lista.filter((u) => u.rol === f);
  });

  conteos = computed(() => {
    const lista = this.usuarios();
    return {
      total: lista.length,
      admins: lista.filter((u) => u.rol === 'Administrador').length,
      meseros: lista.filter((u) => u.rol === 'Mesero').length,
      cocina: lista.filter((u) => u.rol === 'Cocina').length,
    };
  });

  constructor() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');
    this.api.listar().subscribe({
      next: (lista) => {
        this.usuarios.set(lista);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(mensajeDeError(err));
        this.cargando.set(false);
      },
    });
  }

  registrar() {
    const nombre = this.nombre().trim();
    const correo = this.correo().trim();
    const password = this.password();

    if (!nombre) {
      this.error.set('El nombre es obligatorio.');
      return;
    }
    if (!correo || !correo.includes('@')) {
      this.error.set('Ingresa un correo electrónico válido.');
      return;
    }
    if (password.length < 8) {
      this.error.set('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    this.guardando.set(true);
    this.error.set('');

    this.api
      .registrar({
        nombre,
        correo,
        password,
        rol: this.rol(),
      })
      .subscribe({
        next: (creado) => {
          this.guardando.set(false);
          this.usuarios.update((lista) => [...lista, creado]);
          this.nombre.set('');
          this.correo.set('');
          this.password.set('');
          this.rol.set('Mesero');
          this.mostrarPassword.set(false);
          this.toast.exito(`Cuenta creada para ${creado.nombre} (${creado.rol}).`);
        },
        error: (err: HttpErrorResponse) => {
          this.guardando.set(false);
          this.error.set(mensajeDeError(err));
        },
      });
  }
}
