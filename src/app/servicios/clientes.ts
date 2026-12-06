import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Service, inject } from '@angular/core'; // <-- El error estaba aquí, faltaba agregar ', inject'

@Service()
export class Clientes {
    
  url = "http://localhost/minimarket/backend/controladores/clientes.php";

  private http = inject(HttpClient);

  constructor() { }

  consulta(): Observable<any> {
    return this.http.get(`${this.url}?control=consulta`);
  }

  insertar(params: any): Observable<any> {
    return this.http.post(`${this.url}?control=insertar`, JSON.stringify(params));
  }

  editar(id: number, params: any): Observable<any> {
    return this.http.post(`${this.url}?control=editar&id=${id}`, JSON.stringify(params));
  }

  eliminar(id: number): Observable<any> {
    return this.http.get(`${this.url}?control=eliminar&id=${id}`);
  }

}
