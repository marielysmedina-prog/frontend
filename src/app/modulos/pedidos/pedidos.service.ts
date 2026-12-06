import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// EXPOSICIÓN: Declaramos el servicio como una dependencia inyectable global disponible en la raíz del proyecto.
@Injectable({
  providedIn: 'root'
})
export class PedidoService {
  // EXPOSICIÓN: Centralizamos la URL endpoint del backend que procesa las peticiones de los pedidos.
  // NOTA TÉCNICA: Asegurar que coincida con el directorio del backend local ('minimarket').
  private url = 'http://localhost/minimarket/backend/controladores/pedidos.php';
  
  // EXPOSICIÓN: Inyectamos el cliente HttpClient de Angular para ejecutar peticiones asíncronas HTTP.
  private http = inject(HttpClient);

  // EXPOSICIÓN: Método que realiza una petición GET para obtener el listado completo de pedidos históricos.
  consultar(): Observable<any> {
    return this.http.get(`${this.url}?control=consulta`);
  }

  // EXPOSICIÓN: Petición GET enviando el ID por parámetro para listar el contenido del carrito de un pedido específico.
  detalle(id: any): Observable<any> {
    return this.http.get(`${this.url}?control=detalle&id=${id}`);
  }

  // EXPOSICIÓN: Método POST que despacha los datos estructurados del formulario y el carrito al servidor.
  // NOTA TÉCNICA: HttpClient de Angular parsea el objeto automáticamente a JSON, no requiere JSON.stringify.
  insertar(params: any): Observable<any> {
    return this.http.post(`${this.url}?control=insertar`, params);
  }

  // EXPOSICIÓN: Método POST encargado de enviar las modificaciones del pedido al backend basándose en su ID.
  editar(id: number, params: any): Observable<any> {
    return this.http.post(`${this.url}?control=editar&id=${id}`, params);
  }

  // EXPOSICIÓN: Petición GET que envía la instrucción de borrado físico del pedido y sus detalles relacionales.
  eliminar(id: number): Observable<any> {
    return this.http.get(`${this.url}?control=eliminar&id=${id}`);
  }
}
