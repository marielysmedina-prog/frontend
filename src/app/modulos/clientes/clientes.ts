import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-cliente',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class ClienteComponent implements OnInit {
  API = 'http://localhost/minimarket/backend/controladores/clientes.php';

  clientes: any[] = [];
  clientesFiltrados: any[] = [];
  busqueda: string = '';
  mostrarModal = false;
  editando = false;
  cargando = true;

  form: any = {
    id_cliente: '',
    nombre: '',
    apellido: '',
    dni: '',
    telefono: '',
    direccion: '',
    email: '',
    estado: 'Activo'
  };

  constructor(private http: HttpClient) {}

  ngOnInit() { this.consultarClientes(); }

  consultarClientes() {
    this.cargando = true;
    this.http.get<any>(`${this.API}?control=consulta`).subscribe({
      next: (data) => {
        // Si viene null, lo convierte en array vacío
        this.clientes = Array.isArray(data) ? data : [];
        this.clientesFiltrados = [...this.clientes];
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error backend:', err);
        alert('No conecta con el backend. Verifica XAMPP y la ruta: ' + this.API);
        this.cargando = false;
      }
    });
  }

  filtrarClientes() {
    const txt = this.busqueda.toLowerCase().trim();
    if (!txt) {
      this.clientesFiltrados = [...this.clientes];
      return;
    }
    this.clientesFiltrados = this.clientes.filter(c =>
      `${c.nombre} ${c.apellido} ${c.dni} ${c.telefono}`.toLowerCase().includes(txt)
    );
  }

  nuevoCliente() {
    this.editando = false;
    this.form = { nombre: '', apellido: '', dni: '', telefono: '', direccion: '', email: '', estado: 'Activo' };
    this.mostrarModal = true;
  }

  guardarCliente() {
    if (!this.form.nombre || !this.form.apellido) {
      alert('Nombre y apellido son obligatorios');
      return;
    }
    const url = this.editando
      ? `${this.API}?control=editar&id=${this.form.id_cliente}`
      : `${this.API}?control=insertar`;

    this.http.post(url, this.form).subscribe({
      next: () => { this.cerrarModal(); this.consultarClientes(); },
      error: (e) => alert('Error al guardar: ' + e.message)
    });
  }

  editarCliente(c: any) {
    this.editando = true;
    this.form = { ...c };
    this.mostrarModal = true;
  }

  eliminarCliente(id: number) {
    if (!confirm('¿Seguro que quieres eliminar este cliente?')) return;
    this.http.get(`${this.API}?control=eliminar&id=${id}`).subscribe(() => this.consultarClientes());
  }

  cerrarModal() { this.mostrarModal = false; }
}