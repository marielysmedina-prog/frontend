import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { PedidoService } from './pedidos.service';
import { ProductoService } from '../productos/producto.service';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pedidos.html',
  styleUrls: ['./pedidos.css']
})
export class Pedidos implements OnInit {
  nuevos=0; preparando=0; listos=0; entregados=0;
  pedidos:any[]=[]; filtrados:any[]=[]; busqueda='';
  mostrarModal=false; mostrarVer=false; editando=false; idEditando:any=null; guardando=false;
  filtroTipo:string='Todos'; filtroVendedor:string='Todos'; filtroEstado:string='Todos';
  estados:string[]=['Nuevo','Preparando','Listo','Entregado'];
  departamentos=['Amazonas','Antioquia','Atlántico','Bolívar','Cundinamarca','Valle del Cauca','Santander','Sucre','Tolima','Bogotá D.C.'];
  mapaCiudades:any={'Amazonas':['Leticia'],'Antioquia':['Medellín'],'Atlántico':['Barranquilla'],'Bolívar':['Cartagena'],'Cundinamarca':['Bogotá'],'Valle del Cauca':['Cali'],'Sucre':['Sincelejo'],'Tolima':['Ibagué'],'Santander':['Bucaramanga'],'Bogotá D.C.':['Bogotá']};
  ciudades:string[]=['Bogotá'];
  nuevo:any={cliente:'',telefono:'',direccion:'',ciudad:'Bogotá',departamento:'Cundinamarca',subtotal:0,costoEnvio:12000,total:12000,articulos:0,descripcion:'',estado:'Nuevo',documento:'CC',email:'',barrio:'',codigoPostal:''};
  busquedaProd=''; cantidadProd=1; productos:any[]=[]; productosFiltrados:any[]=[]; carrito:any[]=[]; productoSeleccionado:any=null;
  verPedido:any=null; verCarrito:any[]=[];

  constructor(private spedidos: PedidoService, private sproductos: ProductoService, private http: HttpClient){}

  ngOnInit(){ this.cargar(); this.cargarProductos(); this.onDepartamentoChange(); }

  onDepartamentoChange(){
    this.ciudades=this.mapaCiudades[this.nuevo.departamento]||['Bogotá','Medellín','Cali','Cartagena'];
    if(!this.ciudades.includes(this.nuevo.ciudad)) this.nuevo.ciudad=this.ciudades[0];
    this.calcularTotalCarrito();
  }

  cargar(){
    this.spedidos.consultar().subscribe({
      next:(res:any)=>{
        let lista = res.data || res.resultado || res || [];
        if(!Array.isArray(lista)) lista = [];
        this.pedidos = lista.map((p:any)=>{
          let n=(p.cliente||'C').split(' '); 
          p.iniciales = ((n[0]?.[0]||'C') + (n[1]?.[0]||'')).toUpperCase();
          if(!p.tipo) p.tipo='En línea';
          if(!p.vendedor) p.vendedor='Admin';
          if(!p.estado) p.estado='Nuevo';
          return p;
        });
        this.filtrados = [...this.pedidos];
        this.contarEstados();
      },
      error:()=>{ this.pedidos=[]; this.filtrados=[]; }
    });
  }

  contarEstados(){
    this.nuevos = this.pedidos.filter(p=>p.estado==='Nuevo').length;
    this.preparando = this.pedidos.filter(p=>p.estado==='Preparando').length;
    this.listos = this.pedidos.filter(p=>p.estado==='Listo').length;
    this.entregados = this.pedidos.filter(p=>p.estado==='Entregado').length;
  }

  cargarProductos(){
    this.sproductos.getProductos().subscribe({
      next:(res:any)=>{
        let lista=res.data||res.resultado||res||[];
        if(Array.isArray(lista) && lista.length>0) this.productos=lista; 
        else this.cargarProductosDirecto();
      },
      error:()=> this.cargarProductosDirecto()
    });
  }
  cargarProductosDirecto(){
    this.http.get('http://localhost/ctrl_store_db/backend/controladores/productos.php').subscribe({
      next:(res:any)=>{ let lista=res.data||res||[]; if(Array.isArray(lista)) this.productos=lista; }
    });
  }

  onBuscarProducto(){
    const q=this.busquedaProd.toLowerCase().trim();
    if(!q){ this.productosFiltrados=[]; return; }
    this.productosFiltrados=this.productos.filter((p:any)=>{
      let nombre=(p.nombre||p.nombre_producto||'').toLowerCase();
      let codigo=(p.codigo||p.id_productos||'').toString().toLowerCase();
      return nombre.includes(q) || codigo.includes(q);
    }).slice(0,8);
  }

  seleccionarProducto(){
    let prod = this.productoSeleccionado || this.productosFiltrados[0];
    if(!prod){ alert('Busca un producto primero'); return; }
    this.productoSeleccionado = prod;
    this.busquedaProd = prod.nombre || prod.nombre_producto;
    this.productosFiltrados = [];
  }

  agregarAlCarrito(){
    let prod = this.productoSeleccionado || this.productosFiltrados[0];
    if(!prod){ 
      alert('Busca y selecciona un producto primero'); 
      return; 
    }
    
    const stockDisponible = Number(prod.stock || prod.stock_actual || prod.cantidad || 0);
    const precio = Number(prod.precio_venta || prod.precio || 0);
    const idProd = prod.id_productos || prod.id;
    const cant = Number(this.cantidadProd) || 1;

    if (stockDisponible <= 0) {
      alert(`¡El producto "${prod.nombre || prod.nombre_producto}" no tiene stock disponible!`);
      return;
    }

    const ex = this.carrito.find((c:any)=>c.id == idProd);
    const cantidadActualEnCarrito = ex ? ex.cantidad : 0;
    const cantidadTotalSolicitada = cantidadActualEnCarrito + cant;

    if (cantidadTotalSolicitada > stockDisponible) {
      alert(`No puedes agregar ${cant} unidades. Solo hay ${stockDisponible} disponible(s) en stock (ya tienes ${cantidadActualEnCarrito} en el carrito).`);
      return;
    }

    if(ex){ 
      ex.cantidad += cant; 
      ex.subtotal = ex.cantidad * ex.precio; 
    } else { 
      this.carrito.push({
        id: idProd,
        nombre: prod.nombre || prod.nombre_producto,
        codigo: prod.codigo || idProd,
        precio: precio,
        cantidad: cant,
        subtotal: cant * precio
      }); 
    }
    
    this.calcularTotalCarrito(); 
    this.busquedaProd = ''; 
    this.productoSeleccionado = null; 
    this.productosFiltrados = []; 
    this.cantidadProd = 1;
  }

  quitarDelCarrito(i:number){ 
    this.carrito.splice(i,1); 
    this.calcularTotalCarrito(); 
  }

  calcularTotalCarrito(){ 
    const sub=this.carrito.reduce((s:any,c:any)=>s+Number(c.subtotal||0),0); 
    const items=this.carrito.reduce((s:any,c:any)=>s+Number(c.cantidad||0),0); 
    this.nuevo.subtotal=sub; 
    this.nuevo.articulos=items; 
    this.nuevo.descripcion=this.carrito.map((c:any)=>`${c.nombre} x${c.cantidad}`).join(', '); 
    this.nuevo.total=sub+Number(this.nuevo.costoEnvio||0); 
  }

  calcularTotal(){ 
    this.nuevo.total=Number(this.nuevo.subtotal||0)+Number(this.nuevo.costoEnvio||0); 
  }
  
  onBuscar(){
    if(!this.busqueda && this.filtroTipo==='Todos' && this.filtroVendedor==='Todos' && this.filtroEstado==='Todos'){
      this.filtrados = [...this.pedidos];
      return;
    }
    const q=this.busqueda.toLowerCase().trim();
    this.filtrados=this.pedidos.filter((p:any)=>{
      const txt = `${p.id} ${p.cliente} ${p.telefono} ${p.direccion} ${p.ciudad}`.toLowerCase();
      const okQ = q==='' || txt.includes(q);
      const okTipo = this.filtroTipo==='Todos' || p.tipo===this.filtroTipo;
      const okVend = this.filtroVendedor==='Todos' || (p.vendedor||'Admin')===this.filtroVendedor;
      const okEst = this.filtroEstado==='Todos' || p.estado===this.filtroEstado;
      return okQ && okTipo && okVend && okEst;
    });
  }

  limpiar(){ 
    this.busqueda=''; 
    this.filtroTipo='Todos'; 
    this.filtroVendedor='Todos'; 
    this.filtroEstado='Todos'; 
    this.filtrados=[...this.pedidos]; 
  }

  eliminar(p:any){
  if(!confirm(`¿Seguro que quieres borrar el pedido #${p.id} de ${p.cliente}?`)) return;
  this.spedidos.eliminar(p.id).subscribe({
    next: ()=>{ alert('Pedido borrado'); this.cargar(); },
    error: ()=>{ this.cargar(); }
  });
}

  abrirModal(){ 
    this.editando=false; 
    this.carrito=[]; 
    this.busquedaProd=''; 
    this.nuevo={cliente:'',telefono:'',direccion:'',ciudad:'Bogotá',departamento:'Cundinamarca',subtotal:0,costoEnvio:12000,total:12000,articulos:0,descripcion:'',estado:'Nuevo',documento:'CC',email:'',barrio:'',codigoPostal:''}; 
    this.onDepartamentoChange(); 
    this.mostrarModal=true; 
  }

  cerrarModal(){ 
    this.mostrarModal=false; 
  }

  ver(p:any){ 
    this.verPedido=p; 
    this.verCarrito=[]; 
    this.mostrarVer=true; 
    this.spedidos.detalle(p.id).subscribe((res:any)=>{ let lista=res.data||res||[]; this.verCarrito=Array.isArray(lista)?lista:[]; }); 
  }

  cerrarVer(){ 
    this.mostrarVer=false; 
  }

  editar(p:any){
    this.editando=true; 
    this.idEditando=p.id; 
    this.nuevo={...p}; 
    this.carrito=[]; 
    this.onDepartamentoChange();
    if(!this.ciudades.includes(this.nuevo.ciudad)) this.ciudades.unshift(this.nuevo.ciudad);
    this.spedidos.detalle(p.id).subscribe((res:any)=>{ const lista=res.data||res||[]; this.carrito=Array.isArray(lista)?lista.map((c:any)=>({ id:c.id||c.id_producto, codigo:c.codigo, nombre:c.nombre, precio:Number(c.precio||c.precio_unitario), cantidad:Number(c.cantidad), subtotal:Number(c.subtotal) })):[]; this.calcularTotalCarrito(); });
    this.mostrarModal=true;
  }

  guardar(){
    if(this.guardando) return; 
    if(this.carrito.length===0){ alert('Agrega al menos un producto'); return; } 
    if(!this.nuevo.cliente||!this.nuevo.telefono||!this.nuevo.direccion){ alert('Falta nombre, teléfono y dirección *'); return; }
    
    for (let item of this.carrito) {
      const productoOriginal = this.productos.find((p: any) => (p.id_productos || p.id) == item.id);
      if (productoOriginal) {
        const stockActual = Number(productoOriginal.stock || productoOriginal.stock_actual || productoOriginal.cantidad || 0);
        if (item.cantidad > stockActual) {
          alert(`Error: El producto "${item.nombre}" excede el stock actual. Stock disponible: ${stockActual}, solicitado: ${item.cantidad}.`);
          return; 
        }
      }
    }

    this.calcularTotalCarrito(); 
    const datosEnviar={...this.nuevo, productos:this.carrito}; 
    this.guardando=true;
    
    const peticion=this.editando?this.spedidos.editar(this.idEditando,datosEnviar):this.spedidos.insertar(datosEnviar);
    peticion.subscribe({ 
      next: ()=>{ this.guardando=false; this.cerrarModal(); this.cargar(); }, 
      error: ()=>{ this.guardando=false; this.cerrarModal(); this.cargar(); } 
    });
  }
}