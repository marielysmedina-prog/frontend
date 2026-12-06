import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProveedoresService } from './proveedores.service';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './proveedores.html',
  styleUrls: ['./proveedores.css']
})
export class Proveedores implements OnInit {
  proveedores: any[] = [];
  mostrarModal = false;
  editando = false;
  idEditando: any = null;

  // Bandera estricta para bloquear doble clic
  private guardandoEnProceso = false;

  nuevo: any = {
    razon_social: '',
    direccion: '',
    telefono: '',
    email: ''
  };

  totalProveedores = 0;
  totalCiudades = 0;
  totalCategorias = 0;
  activosMes = 0;

  constructor(private sproveedores: ProveedoresService) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.sproveedores.consultar().subscribe((res: any) => {
      let lista = res.data || res || [];
      this.proveedores = Array.isArray(lista) ? lista : [];
      this.calcularEstadisticas();
    });
  }

  calcularEstadisticas() {
    this.totalProveedores = this.proveedores.length;
    const direcciones = new Set(this.proveedores.map(p => p.direccion).filter(Boolean));
    this.totalCiudades = direcciones.size || 1;
    this.totalCategorias = 1;
    this.activosMes = this.totalProveedores;
  }

  abrirModal() {
    this.editando = false;
    this.idEditando = null;
    this.guardandoEnProceso = false;
    this.nuevo = { razon_social: '', direccion: '', telefono: '', email: '' };
    this.mostrarModal = true;
  }

  editar(p: any) {
    this.editando = true;
    this.idEditando = p.id_proveedor || p.id;
    this.guardandoEnProceso = false;
    this.nuevo = {
      razon_social: p.razon_social || '',
      direccion: p.direccion || '',
      telefono: p.telefono || '',
      email: p.email || ''
    };
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.guardandoEnProceso = false;
  }

  guardar() {
    if (this.guardandoEnProceso) return;
    this.guardandoEnProceso = true;

    if (!this.nuevo.razon_social) {
      alert('La Razón Social es obligatoria');
      this.guardandoEnProceso = false;
      return;
    }

    const peticion = this.editando 
      ? this.sproveedores.editar(this.idEditando, this.nuevo) 
      : this.sproveedores.insertar(this.nuevo);

    peticion.subscribe({
      next: () => {
        this.guardandoEnProceso = false;
        this.cerrarModal();
        this.cargar();
      },
      error: (err: any) => {
        console.log(err);
        this.guardandoEnProceso = false;
      }
    });
  }
  eliminar(p: any) {
    if (confirm(`¿Estás segura de eliminar al proveedor ${p.razon_social}?`)) {
      const id = p.id_proveedor || p.id;
      this.sproveedores.eliminar(id).subscribe(() => {
        this.cargar();
      });
    }
  }
}