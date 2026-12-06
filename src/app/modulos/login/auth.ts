import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // OJO: http SIN s, y controlador en SINGULAR, como tu carpeta real
  private apiUrl = 'http://localhost/minimarket/backend/controladores/login.php';

  constructor(private http: HttpClient) {}

  // 1. ENTRAR
  login(email: string, clave: string): Observable<any> {
    return this.http.post(`${this.apiUrl}?control=consulta`, { email, password: clave });
  }

  // 2. REGISTRAR - con las 4 preguntas
  registrar(datos: any): Observable<any> {
    return this.http.post(`${this.apiUrl}?control=registro`, datos);
  }

  // 3. RECUPERAR PASO 1: pedir las preguntas con el correo
  pedirPreguntas(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}?control=pedir_preguntas`, { email });
  }

  // 4. RECUPERAR PASO 2: verificar las 4 respuestas, necesita 3 de 4
  verificarRespuestas(email: string, respuestas: any): Observable<any> {
    return this.http.post(`${this.apiUrl}?control=verificar`, { email, ...respuestas });
  }

  // 5. RECUPERAR PASO 3: poner clave nueva
  cambiarClave(email: string, nuevaClave: string): Observable<any> {
    return this.http.post(`${this.apiUrl}?control=cambiar_clave`, { email, nuevaClave });
  }

  estaLogueado(): boolean {
    return !!localStorage.getItem('token');
  }

  cerrarSesion(): void {
    localStorage.clear();
    sessionStorage.clear();
  }

  obtenerNombre(): string {
    return localStorage.getItem('nombre') || 'Usuario';
  }
}