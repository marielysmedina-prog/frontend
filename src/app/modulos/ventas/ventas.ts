import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VentasService } from './ventas.service';
import { ProductoService } from '../productos/producto.service';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ventas.html',
  styleUrls: ['./ventas.css']
})
export class Ventas implements OnInit {
  mostrarModal = false;
  ventas: any[] = [];
  ventasFiltradas: any[] = [];
  filtro: string = '';
  productos: any[] = [];
  filtradosProductos: any[] = [];
  busquedaProd = '';

  carrito: any[] = [];
  cliente = '';
  cedula = '';
  direccion = '';
  telefono = '';
  private guardandoEnProceso = false;

  ventaSeleccionada: any = null;
  mostrarDetalle = false;
  editandoId: any = null;

  constructor(private sventas: VentasService, private sproductos: ProductoService) {}

  ngOnInit() { this.cargarVentas(); this.cargarProductos(); }
  consultar() { this.cargarVentas(); }

  cargarVentas() {
    this.sventas.consultar().subscribe((res: any) => {
      let lista = res.data || res || [];
      this.ventas = Array.isArray(lista) ? lista : [];
      this.filtrar();
    }, (err) => console.log('Error cargar ventas', err));
  }

  filtrar() {
    if (!this.filtro) { this.ventasFiltradas = this.ventas; return; }
    const f = this.filtro.toLowerCase();
    this.ventasFiltradas = this.ventas.filter(v =>
      (v.cedula + '').toLowerCase().includes(f) ||
      (v.cliente + '').toLowerCase().includes(f) ||
      (v.fecha + '').toLowerCase().includes(f) ||
      (v.detalle + '').toLowerCase().includes(f)
    );
  }

  cargarProductos() {
    this.sproductos.consulta().subscribe((res: any) => {
      let lista = res.data || res || [];
      this.productos = Array.isArray(lista) ? lista : [];
      this.filtradosProductos = [...this.productos];
    });
  }

  onBuscarProd() {
    const q = this.busquedaProd.toLowerCase().trim();
    if (!q) { this.filtradosProductos = [...this.productos]; return; }
    this.filtradosProductos = this.productos.filter(p =>
      (p.nombre||'').toLowerCase().includes(q) || (p.codigo||'').toLowerCase().includes(q)
    );
  }

  agregarAlCarrito(p: any) {
  const stock = Number(p.stock ?? p.cantidad ?? 0);
  const idProd = p.id_productos || p.id;

  // 1. Si está en 0, no dejar
  if (stock <= 0) {
    alert(`"${p.nombre}" está AGOTADO, no puedes venderlo`);
    return;
  }

  const existe = this.carrito.find(i => i.id === idProd);

  // 2. Si ya está en el carrito, verificar que no se pase del stock
  if (existe) {
    if (existe.cantidad + 1 > stock) {
      alert(`Solo tienes ${stock} de "${p.nombre}" en stock. Ya tienes ${existe.cantidad} en el carrito.`);
      return;
    }
    existe.cantidad++;
    existe.subtotal = existe.cantidad * existe.precio_venta;
  } else {
    this.carrito.push({
      id: idProd,
      nombre: p.nombre,
      codigo: p.codigo,
      precio_venta: Number(p.precio_venta || p.precio || 0),
      cantidad: 1,
      stock: stock, // <-- GUARDAMOS EL STOCK PARA VALIDAR EL BOTÓN + DEL CARRITO
      subtotal: Number(p.precio_venta || p.precio || 0)
    });
  }
}

  quitarDelCarrito(index: number) { this.carrito.splice(index, 1); }

  cambiarCantidad(item: any, delta: number) {
  // Si le da + y ya llegó al stock, frenar
  if (delta > 0) {
    const stock = Number(item.stock ?? 999999);
    if (item.cantidad + 1 > stock) {
      alert(`Solo tienes ${stock} de "${item.nombre}" en stock`);
      return;
    }
  }

  item.cantidad += delta;
  if (item.cantidad <= 0) item.cantidad = 1;
  item.subtotal = item.cantidad * item.precio_venta;
}

  get totalVenta() { return this.carrito.reduce((sum, i) => sum + i.subtotal, 0); }
  get totalItems() { return this.carrito.reduce((sum, i) => sum + i.cantidad, 0); }
  get ventasHoy() { return this.ventas.reduce((s, v) => s + Number(v.total || 0), 0); }
  get ventasMes() { return this.ventasHoy; }
  get completadas() { return this.ventas.length; }
  get totalTransacciones() { return this.ventas.length; }
  get ticketPromedio() { return this.totalTransacciones ? this.ventasMes / this.totalTransacciones : 0; }

  abrirModal() {
    this.cliente = ''; this.cedula = ''; this.direccion = ''; this.telefono = '';
    this.carrito = []; this.busquedaProd = '';
    this.editandoId = null;
    this.filtradosProductos = [...this.productos];
    this.mostrarModal = true;
  }

  cerrarModal() { this.mostrarModal = false; this.guardandoEnProceso = false; }

  // ===== SOLO UNA VEZ CADA UNA, YA NO DUPLICADAS =====
  verVenta(venta: any){
    this.ventaSeleccionada = venta;
    this.mostrarDetalle = true;
  }

  cerrarDetalle(){
    this.mostrarDetalle = false;
    this.ventaSeleccionada = null;
  }

  editarVenta(venta: any){
    this.editandoId = venta.id_venta || venta.id;
    this.cliente = venta.cliente || '';
    this.cedula = venta.cedula || '';
    this.direccion = venta.direccion || '';
    this.telefono = venta.telefono || '';
    this.carrito = [];
    this.busquedaProd = '';
    this.filtradosProductos = [...this.productos];
    this.mostrarModal = true;
  }

  eliminarVenta(venta: any){ this.eliminar(venta.id_venta || venta.id, venta); }

  eliminar(id: any, venta?: any) {
    const nombre = venta ? `${venta.cliente} por $${venta.total}` : `#${id}`;
    if (confirm(`¿Eliminar la venta ${nombre}?`)) {
      this.sventas.eliminar(id).subscribe({
        next: (res: any) => { alert(res?.mensaje || 'Venta eliminada'); this.cargarVentas(); },
        error: (err) => { console.log(err); alert('Error al eliminar'); }
      });
    }
  }

  guardarVenta() {
    if (this.carrito.length === 0) { alert('Agrega al menos 1 producto'); return; }
    if (this.guardandoEnProceso) return;
    this.guardandoEnProceso = true;

    const datos = {
      cliente: this.cliente.trim() || 'Cliente General',
      cedula: this.cedula || '',
      direccion: this.direccion || '',
      telefono: this.telefono || '',
      total: this.totalVenta,
      cantidad_total: this.totalItems,
      productos: this.carrito,
      detalle: this.carrito.map(i => `${i.nombre} x${i.cantidad}`).join(', '),
      estado: 'Completada',
      id_usuario: Number(sessionStorage.getItem('id') || 1)
    };

    const eraEdicion = this.editandoId != null;
    const peticion = eraEdicion ? this.sventas.editar(this.editandoId, datos) : this.sventas.insertar(datos);

    peticion.subscribe({
      next: (res: any) => {
        if (res.resultado === 'error') { alert('Error BD: ' + res.mensaje); this.guardandoEnProceso = false; return; }
        this.guardandoEnProceso = false;
        this.editandoId = null;
        this.cerrarModal();
        this.cargarVentas();
        alert(eraEdicion ? 'Venta editada' : 'Venta guardada');
      },
      error: (err: any) => { console.log(err); this.guardandoEnProceso = false; alert('Error al guardar'); }
    });
  }
}