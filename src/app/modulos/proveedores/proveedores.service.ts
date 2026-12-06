import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProveedoresService {
  private url = 'http://localhost/minimarket/backend/controladores/proveedores.php';

  constructor(private http: HttpClient) {}

  consultar(): Observable<any> {
    return this.http.get(`${this.url}?control=consulta`);
  }

  insertar(data: any): Observable<any> {
    return this.http.post(`${this.url}?control=insertar`, data);
  }

  editar(id: any, data: any): Observable<any> {
    return this.http.post(`${this.url}?control=editar&id=${id}`, data);
  }

  eliminar(id: any): Observable<any> {
    return this.http.get(`${this.url}?control=eliminar&id=${id}`);
  }
}