import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ComprasService {
  private url = "http://localhost/minimarket/backend/controladores/compras.php";
  private urlProveedores = "http://localhost/minimarket/backend/controladores/proveedores.php";
  private urlProductos = "http://localhost/minimarket/backend/controladores/productos.php";

  constructor(private http: HttpClient) {}

  consultar(): Observable<any> {
    return this.http.get(`${this.url}?control=consulta`);
  }
  consultarProveedores(): Observable<any> {
    return this.http.get(`${this.urlProveedores}?control=consulta`);
  }
  consultarProductos(): Observable<any> {
    return this.http.get(`${this.urlProductos}?control=consulta`);
  }
  insertar(params: any): Observable<any> {
    return this.http.post(`${this.url}?control=insertar`, JSON.stringify(params));
  }
  editar(id: any, params: any): Observable<any> {
    return this.http.post(`${this.url}?control=editar&id=${id}`, JSON.stringify(params));
  }
  eliminar(id: any): Observable<any> {
    return this.http.get(`${this.url}?control=eliminar&id=${id}`);
  }
}