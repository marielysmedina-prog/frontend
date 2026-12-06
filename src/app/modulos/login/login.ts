import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  // Login
  email: string = '';
  clave: string = '';
  // Registro
  nombre: string = '';
  // 4 preguntas de seguridad
  ciudad_nacimiento: string = '';
  color_favorito: string = '';
  cedula: string = '';
  animal_favorito: string = '';
  // Recuperar
  nuevaClave: string = '';

  error: string = '';
  exito: string = '';
  verClave = false;
  cargando = false;

  // vista: 'login' | 'registro' | 'recuperar_email' | 'recuperar_preguntas' | 'recuperar_nueva'
  vista: string = 'login';

  constructor(private router: Router, private authService: AuthService) {}

  toggleClave() { this.verClave = !this.verClave; }

  cambiarVista(v: string) {
    this.vista = v;
    this.error = '';
    this.exito = '';
  }

  // --- 1. ENTRAR ---
  ingresar() {
    if (!this.email || !this.clave) { this.error = 'Complete todos los campos'; return; }
    this.cargando = true; this.error = '';
    this.authService.login(this.email, this.clave).subscribe({
      next: (res: any) => {
        if (res.success) {
          localStorage.setItem('nombre', res.usuario.nombre);
          localStorage.setItem('usuario', res.usuario.email);
          localStorage.setItem('token', res.token);
          sessionStorage.setItem('id', res.usuario.id);
          sessionStorage.setItem('id_usuario', res.usuario.id);
          sessionStorage.setItem('rol', res.usuario.rol);
          sessionStorage.setItem('nombre', res.usuario.nombre);
          this.router.navigate(['/dashboard']);
        } else { this.error = res.message || 'Usuario o contraseña incorrectos'; }
        this.cargando = false;
      },
      error: (err: any) => { this.error = 'No se pudo conectar. Revisa que Apache esté prendido'; console.error(err); this.cargando = false; }
    });
  }

  // --- 2. REGISTRAR ---
  registrarse() {
    if (!this.nombre || !this.email || !this.clave || !this.ciudad_nacimiento || !this.color_favorito || !this.cedula || !this.animal_favorito) {
      this.error = 'Complete todos los campos, incluyendo las 4 preguntas'; return;
    }
    this.cargando = true; this.error = '';
    this.authService.registrar({
      nombre: this.nombre, email: this.email, password: this.clave,
      ciudad_nacimiento: this.ciudad_nacimiento, color_favorito: this.color_favorito,
      cedula: this.cedula, animal_favorito: this.animal_favorito
    }).subscribe({
      next: (res: any) => {
        if (res.success) { this.exito = 'Usuario creado, ahora puedes entrar'; this.cambiarVista('login'); this.clave=''; }
        else { this.error = res.message || 'No se pudo registrar'; }
        this.cargando = false;
      },
      error: (err: any) => { this.error = 'No se pudo conectar'; console.error(err); this.cargando = false; }
    });
  }

  // --- 3. RECUPERAR PASO 1 ---
  pedirPreguntas() {
    if (!this.email) { this.error = 'Escribe tu correo'; return; }
    this.cargando = true; this.error = '';
    this.authService.pedirPreguntas(this.email).subscribe({
      next: (res: any) => {
        if (res.success) { this.cambiarVista('recuperar_preguntas'); this.ciudad_nacimiento=''; this.color_favorito=''; this.cedula=''; this.animal_favorito=''; }
        else { this.error = res.message || 'Correo no encontrado'; }
        this.cargando = false;
      },
      error: (err: any) => { this.error = 'No se pudo conectar'; this.cargando = false; }
    });
  }

  // --- 3. RECUPERAR PASO 2: verificar 3 de 4 ---
  verificar() {
    this.cargando = true; this.error = '';
    this.authService.verificarRespuestas(this.email, {
      ciudad_nacimiento: this.ciudad_nacimiento, color_favorito: this.color_favorito,
      cedula: this.cedula, animal_favorito: this.animal_favorito
    }).subscribe({
      next: (res: any) => {
        if (res.success) { this.cambiarVista('recuperar_nueva'); this.exito = `Acertaste ${res.aciertos} de 4, puedes poner tu clave nueva`; }
        else { this.error = res.message || `Solo acertaste ${res.aciertos || 0} de 4, necesitas 3`; }
        this.cargando = false;
      },
      error: (err: any) => { this.error = 'No se pudo conectar'; this.cargando = false; }
    });
  }

  // --- 3. RECUPERAR PASO 3 ---
  guardarNuevaClave() {
    if (!this.nuevaClave) { this.error = 'Escribe la clave nueva'; return; }
    this.cargando = true;
    this.authService.cambiarClave(this.email, this.nuevaClave).subscribe({
      next: (res: any) => {
        if (res.success) { this.exito = 'Clave cambiada, ya puedes entrar'; this.cambiarVista('login'); this.clave=''; this.nuevaClave=''; }
        else { this.error = res.message || 'No se pudo cambiar'; }
        this.cargando = false;
      },
      error: (err: any) => { this.error = 'No se pudo conectar'; this.cargando = false; }
    });
  }
}