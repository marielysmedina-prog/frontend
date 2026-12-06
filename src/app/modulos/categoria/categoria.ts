import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriaService } from './categoria.service';

@Component({
  selector: 'app-categoria',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categoria.html',
  styleUrls: ['./categoria.css'],
})
export class Categoria implements OnInit {
  categorias: any[] = [];
  busqueda = '';
  showModal = false;
  editando = false;
  idEditando: number | null = null;
  mensaje = '';
  guardandoEnProceso = false;

  form: any = { nombre_categoria: '' };

  private categoriaService = inject(CategoriaService);

  ngOnInit() {
    this.cargarCategorias();
  }

  cargarCategorias() {
    this.categoriaService.consulta().subscribe({
      next: (res: any) => {
        console.log('CATEGORIAS QUE LLEGAN:', res);
        let lista = res.data || res.resultado || res || [];
        if (!Array.isArray(lista)) lista = [];
        this.categorias = lista;
      },
      error: (err) => {
        console.log('ERROR CATEGORIAS:', err);
        this.categorias = [];
      }
    });
  }

  get filtradas(): any[] {
    if (!this.busqueda) return this.categorias;
    const q = this.busqueda.toLowerCase();
    return this.categorias.filter((c: any) => {
      const nombre = c.nombre_categoria || c.nombre || '';
      return nombre.toLowerCase().includes(q);
    });
  }

  abrirModalCrear() {
    this.editando = false;
    this.idEditando = null;
    this.form = { nombre_categoria: '' };
    this.guardandoEnProceso = false;
    this.mensaje = '';
    this.showModal = true;
  }

  abrirModalEditar(c: any) {
    this.editando = true;
    // Capturamos id_categoria asegurando que tome el nombre exacto de tu BD
    this.idEditando = c.id_categoria || c.id_categorias || c.id;
    this.form = { nombre_categoria: c.nombre_categoria || c.nombre || '' };
    this.guardandoEnProceso = false;
    this.mensaje = '';
    this.showModal = true;
    console.log('ID EDITANDO:', this.idEditando); // Para verificar en consola del navegador
  }

  cerrarModal() {
    this.showModal = false;
    this.guardandoEnProceso = false;
  }

  guardar() {
    if (!this.form.nombre_categoria || !this.form.nombre_categoria.trim()) {
      alert('El nombre de la categoría es obligatorio');
      return;
    }
    if (this.guardandoEnProceso) return;
    this.guardandoEnProceso = true;

    const peticion = this.editando
      ? this.categoriaService.editar(this.idEditando!, this.form)
      : this.categoriaService.insertar(this.form);

    peticion.subscribe({
      next: (res: any) => {
        console.log('GUARDADO:', res);
        this.mensaje = '✅ Guardado correctamente';
        this.guardandoEnProceso = false;
        setTimeout(() => {
          this.cerrarModal();
          this.cargarCategorias();
        }, 800);
      },
      error: (err) => {
        console.log('ERROR GUARDAR:', err);
        this.mensaje = '❌ Error al procesar la solicitud';
        this.guardandoEnProceso = false;
      }
    });
  }

  eliminar(c: any) {
    const id = c.id_categoria || c.id_categorias || c.id;
    const nombreCat = c.nombre_categoria || c.nombre || 'esta categoría';
    
    if (confirm(`¿Estás segura de eliminar la categoría "${nombreCat}"?`)) {
      this.categoriaService.eliminar(id).subscribe({
        next: (res: any) => { 
          console.log('ELIMINADO:', res);
          this.cargarCategorias(); 
        },
        error: (err) => { 
          console.log('ERROR ELIMINAR:', err); 
        }
      });
    }
  }
}