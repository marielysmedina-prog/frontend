import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from './producto.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './producto.html',
  styleUrls: ['./producto.css'] // <-- Asegúrate de que este archivo exista en tu carpeta
})
export class Productos implements OnInit {
  productos:any[]=[];
  filtrados:any[]=[];
  busqueda='';
  mostrarModal=false;
  editando=false;
  idEditando:any=null;
  
  nuevo:any={
    nombre:'', codigo:'', categoria:'General',
    precio_compra:0, precio_venta:0, stock:0, descripcion:''
  };

  constructor(private sproductos: ProductoService){}

  ngOnInit(){ this.cargar(); }

  cargar(){
    this.sproductos.consulta().subscribe((res:any)=>{
      let lista=res.data||res||[];
      this.productos=Array.isArray(lista)?lista:[];
      this.filtrados=[...this.productos];
    });
  }

  onBuscar(){
    const q=this.busqueda.toLowerCase().trim();
    if(!q){ this.filtrados=[...this.productos]; return; }
    this.filtrados=this.productos.filter((p:any)=>
      (p.nombre||'').toLowerCase().includes(q) || 
      (p.codigo||'').toLowerCase().includes(q)
    );
  }

  abrirModal(){
    this.editando=false;
    this.nuevo={nombre:'', codigo:'', categoria:'General', precio_compra:0, precio_venta:0, stock:0, descripcion:''};
    this.mostrarModal=true;
  }

  editar(p:any){
    this.editando=true;
    this.idEditando=p.id_productos || p.id;
    this.nuevo={...p, precio_compra: Number(p.precio_compra||0), precio_venta: Number(p.precio_venta||p.precio||0), stock: Number(p.stock||0)};
    this.mostrarModal=true;
  }

  cerrarModal(){ this.mostrarModal=false; }

  guardar(){
    if(!this.nuevo.nombre || !this.nuevo.precio_venta){ alert('Nombre y precio son obligatorios'); return; }
    const peticion = this.editando ? this.sproductos.editar(this.idEditando, this.nuevo) : this.sproductos.insertar(this.nuevo);
    peticion.subscribe({
      next: ()=>{ this.cerrarModal(); this.cargar(); },
      error: (err:any)=>{ console.log(err); this.cerrarModal(); this.cargar(); }
    });
  }

  eliminar(p:any){
    if(confirm(`¿Eliminar ${p.nombre}?`)){
      const id=p.id_productos||p.id;
      this.sproductos.eliminar(id).subscribe(()=>{ this.cargar(); });
    }
  }

  getStockClass(stock:number){
    if(stock<=0) return 'stock-agotado';
    if(stock<5) return 'stock-bajo';
    return 'stock-ok';
  }
}