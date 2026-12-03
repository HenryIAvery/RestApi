import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  auth = inject(Auth);
  private router = inject(Router);

  correo = '';
  password = '';
  error = signal('');
  cargando = signal(false);

  entrar() {
    this.error.set('');
    this.cargando.set(true);

    this.auth.login(this.correo, this.password).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigateByUrl(this.auth.inicio());
      },
      error: () => {
        this.error.set('Correo o contraseña incorrectos.');
        this.cargando.set(false);
      },
    });
  }

  cerrarSesion() {
    this.auth.salir();
  }
}
