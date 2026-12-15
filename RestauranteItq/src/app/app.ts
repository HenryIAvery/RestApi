import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from './services/auth';
import { Carrito } from './services/carrito';
import { ToastService } from './services/toast';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  auth = inject(Auth);
  carrito = inject(Carrito);
  toast = inject(ToastService);
  private router = inject(Router);

  menuAbierto = signal(false);

  alternarMenu() {
    this.menuAbierto.update((v) => !v);
  }

  cerrarMenu() {
    this.menuAbierto.set(false);
  }

  salir() {
    this.auth.salir();
    this.cerrarMenu();
    this.toast.mostrar('Sesión cerrada correctamente.', 'info');
    this.router.navigate(['/login']);
  }
}
