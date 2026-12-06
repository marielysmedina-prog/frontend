// Componente Usuario - Controlador Frontend Angular
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-usuario',
  standalone: true, // Angular nuevo, sin modulos
  imports: [CommonModule, FormsModule], // Necesario para ngModel y ngFor
  templateUrl: './usuario.html',
  styleUrl: './usuario.css'
})
export class UsuarioComponent implements OnInit {
  // URL de tu backend PHP que ya hicimos
  API = 'http://localhost/minimarket/backend/controladores/usuarios.php';
  
  usuarios: any[] = []; // Todos los usuarios de la BD
  usuariosFiltrados: any[] = []; // Para el buscador
  filtro: string = '';
  
  mostrarModal = false;
  editando = false;

  // Formulario
  form: any = {
    id_usuario: '',
    nombre: '',
    apellido: '',
    usuario: '',
    clave: '',
    rol: 'Cajero',
    estado: 'Activo'
  };

  constructor(private http: HttpClient) {} // Inyecta HttpClient

  ngOnInit() {
    this.consultar(); // Carga al iniciar
  }

  // CONSULTA - Trae todos
  consultar() {
    this.http.get<any[]>(`${this.API}?control=consulta`).subscribe(data => {
      this.usuarios = data;
      this.usuariosFiltrados = data;
    });
  }

  // FILTRAR - Buscador
  filtrar() {
    const txt = this.filtro.toLowerCase();
    this.usuariosFiltrados = this.usuarios.filter(u => 
      (u.nombre + u.apellido + u.usuario).toLowerCase().includes(txt)
    );
  }

  // NUEVO - Abre modal vacío
  nuevo() {
    this.editando = false;
    this.form = { nombre: '', apellido: '', usuario: '', clave: '', rol: 'Cajero', estado: 'Activo' };
    this.mostrarModal = true;
  }

  // GUARDAR - Insertar o Editar
  guardar() {
    if (this.editando) {
      // Editar
      this.http.post(`${this.API}?control=editar&id=${this.form.id_usuario}`, this.form).subscribe(() => {
        this.cerrarModal();
        this.consultar();
      });
    } else {
      // Insertar
      this.http.post(`${this.API}?control=insertar`, this.form).subscribe(() => {
        this.cerrarModal();
        this.consultar();
      });
    }
  }

  // CARGAR PARA EDITAR
  cargarParaEditar(u: any) {
    this.editando = true;
    this.form = { ...u }; // Copia datos
    this.mostrarModal = true;
  }

  // ELIMINAR
  eliminar(id: any) {
    if (confirm('¿Eliminar este usuario?')) {
      this.http.get(`${this.API}?control=eliminar&id=${id}`).subscribe(() => {
        this.consultar();
      });
    }
  }

  cerrarModal() {
    this.mostrarModal = false;
  }
}