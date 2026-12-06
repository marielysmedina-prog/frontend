import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComprasService } from './compras.service';

@Component({
  selector: 'app-compras',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './compras.html',
  styleUrls: ['./compras.css']
})
export class Compras implements OnInit {
  compras: any[] = [];
  proveedores: any[] = [];
  productos: any[] = [];
  
  showModal = false;
  editando = false;
  idEditando: any = null;
  busqueda = '';
  mensaje = '';
  private guardandoEnProceso = false;

  form: any = {
    fecha: '',
    id_proveedor: '',
    iva: 0,
    total_compra: 0
  };

  itemTemporal: any = {
    id_productos: '',
    cantidad: 1,
    precio_compra: 0
  };

  detallesCompra: any[] = [];
  totalCompras = 0;

  constructor(private comprasService: ComprasService) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.comprasService.consultar().subscribe({
      next: (res: any) => {
        console.log("COMPRAS QUE LLEGAN:", res); // <-- SOLO AGREGADO PARA VER SI LLEGA
        let lista = res.data || res || [];
        this.compras = Array.isArray(lista) ? lista : [];
        this.calcularTotales();
      },
      error: (err:any) => { console.log("ERROR COMPRAS:", err); this.compras = []; }
    });

    this.comprasService.consultarProveedores().subscribe({
      next: (res: any) => {
        let lista = res.data || res || [];
        this.proveedores = Array.isArray(lista) ? lista : [];
      }
    });

    this.comprasService.consultarProductos().subscribe({
      next: (res: any) => {
        let lista = res.data || res || [];
        this.productos = Array.isArray(lista) ? lista : [];
      }
    });
  }

  calcularTotales(): void {
    this.totalCompras = this.compras.reduce((acc, c) => acc + Number(c.total_compra || 0), 0);
  }

  calcularSubtotalLinea(item: any): number {
    const cant = Number(item.cantidad || 0);
    const precio = Number(item.precio_compra || 0);
    return cant * precio;
  }

  recalcularTotalGeneral(): void {
    const subtotalGeneral = this.detallesCompra.reduce((acc, item) => {
      return acc + this.calcularSubtotalLinea(item);
    }, 0);
    const ivaPorcentaje = Number(this.form.iva || 0);
    this.form.total_compra = subtotalGeneral + (subtotalGeneral * (ivaPorcentaje / 100));
  }

  agregarProductoDetalle(): void {
    if (!this.itemTemporal.id_productos || !this.itemTemporal.cantidad || this.itemTemporal.precio_compra <= 0) {
      alert('Seleccione un producto, ingrese una cantidad válida y un precio de compra mayor a 0.');
      return;
    }
    const prodSeleccionado = this.productos.find(p => String(p.id_productos) === String(this.itemTemporal.id_productos));
    const nombreProducto = prodSeleccionado ? prodSeleccionado.nombre : 'Producto';
    this.detallesCompra.push({
      id_productos: this.itemTemporal.id_productos,
      nombre: nombreProducto,
      cantidad: Number(this.itemTemporal.cantidad),
      precio_compra: Number(this.itemTemporal.precio_compra)
    });
    this.itemTemporal = {
      id_productos: '',
      cantidad: 1,
      precio_compra: 0
    };
    this.recalcularTotalGeneral();
  }

  quitarDetalle(index: number): void {
    this.detallesCompra.splice(index, 1);
    this.recalcularTotalGeneral();
  }

  get filtradas(): any[] {
    if (!this.busqueda) return this.compras;
    const q = this.busqueda.toLowerCase();
    return this.compras.filter((c: any) => 
      String(c.id_compra || '').toLowerCase().includes(q) ||
      String(c.razon_social || '').toLowerCase().includes(q) ||
      String(c.nombre || '').toLowerCase().includes(q)
    );
  }

  abrirModal(): void {
    this.editando = false;
    this.idEditando = null;
    this.guardandoEnProceso = false;
    this.detallesCompra = [];
    this.form = {
      fecha: new Date().toISOString().split('T')[0],
      id_proveedor: '',
      iva: 0,
      total_compra: 0
    };
    this.itemTemporal = {
      id_productos: '',
      cantidad: 1,
      precio_compra: 0
    };
    this.showModal = true;
  }

  editar(c: any): void {
    this.editando = true;
    this.idEditando = c.id_compra;
    this.guardandoEnProceso = false;
    this.form = {
      fecha: c.fecha || '',
      id_proveedor: c.id_proveedor || '',
      iva: c.iva || 0,
      total_compra: c.total_compra || 0
    };
    this.detallesCompra = c.detalles || c.productos || [{
      id_productos: c.id_productos || '',
      nombre: c.nombre || '',
      cantidad: Number(c.cantidad || 1),
      precio_compra: Number(c.precio_compra || 0)
    }];
    this.showModal = true;
  }

  cerrarModal(): void {
    this.showModal = false;
    this.mensaje = '';
    this.guardandoEnProceso = false;
  }

  guardar(): void {
    if (!this.form.id_proveedor) {
      alert('Debe seleccionar un proveedor obligatorio.');
      return;
    }
    if (this.detallesCompra.length === 0) {
      alert('Debe agregar al menos un producto a la lista de compra.');
      return;
    }
    if (this.guardandoEnProceso) return;
    this.guardandoEnProceso = true;
    const payload = {
      fecha: this.form.fecha,
      id_proveedor: this.form.id_proveedor,
      iva: this.form.iva,
      total_compra: this.form.total_compra,
      productos: this.detallesCompra
    };
    const peticion = this.editando
      ? this.comprasService.editar(this.idEditando, payload)
      : this.comprasService.insertar(payload);
    peticion.subscribe({
      next: () => {
        this.mensaje = '✅ Guardado correctamente';
        this.guardandoEnProceso = false;
        setTimeout(() => {
          this.cerrarModal();
          this.cargarDatos();
        }, 800);
      },
      error: () => {
        this.mensaje = '❌ Error al guardar';
        this.guardandoEnProceso = false;
      }
    });
  }

  eliminar(c: any): void {
    if (confirm(`¿Estás segura de eliminar la compra #${c.id_compra}?`)) {
      this.comprasService.eliminar(c.id_compra).subscribe(() => {
        this.cargarDatos();
      });
    }
  }
}