import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class VentasService {
  private url = 'http://localhost/minimarket/backend/controladores/ventas.php';

  private headers = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  constructor(private http: HttpClient) {}

  consultar(): Observable<any> {
    return this.http.get(`${this.url}?control=consulta`);
  }

  insertar(data: any): Observable<any> {
    return this.http.post(`${this.url}?control=insertar`, data, { headers: this.headers });
  }

  editar(id: any, data: any): Observable<any> {
    return this.http.post(`${this.url}?control=editar&id=${id}`, data, { headers: this.headers });
  }

  eliminar(id: any): Observable<any> {
    // ARREGLADO: antes era GET y se cacheaba, ahora es DELETE y si funciona con tu PHP
    return this.http.delete(`${this.url}?control=eliminar&id=${id}`);
  }

  // Por si lo necesitas para el botón VER 👁️
  ver(id: any): Observable<any> {
    return this.http.get(`${this.url}?control=ver&id=${id}`);
  }
}