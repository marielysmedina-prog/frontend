import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private apiUrl = 'http://localhost/minimarket/backend/controladores/productos.php';
  
  constructor(private http: HttpClient) {}

  consulta(){
    return this.http.get<any>(`${this.apiUrl}?control=consulta`);
  }

  getProductos(){
    return this.http.get<any>(`${this.apiUrl}?control=consulta`);
  }

  insertar(datos:any){
    return this.http.post<any>(`${this.apiUrl}?control=insertar`, datos);
  }

  editar(id:any, datos:any){
    return this.http.post<any>(`${this.apiUrl}?control=editar&id=${id}`, datos);
  }

  eliminar(id:any){
    return this.http.get<any>(`${this.apiUrl}?control=eliminar&id=${id}`);
  }
}