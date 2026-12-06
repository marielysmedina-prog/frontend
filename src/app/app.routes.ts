import { Routes } from '@angular/router';
// 1. IMPORTA EL GUARD - Esta es la llave que bloquea
import { validaruserGuard } from './guard/validaruser-guard';

export const routes: Routes = [
  // 1. Rutas Públicas (Sin menús, cualquiera las ve)
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { 
    path: 'login', 
    loadComponent: () => import('./modulos/login/login').then((m: any) => m.Login || m.LoginComponent) 
  },

  // 2. Rutas Privadas / Panel (Aquí va el menú lateral)
  // A TODO este bloque le ponemos el candado
  {
    path: '',
    loadComponent: () => import('./modulos/estructura/main').then((m: any) => m.Main),
    // ESTA LÍNEA ES LA QUE FALTA - Bloquea todo lo de adentro si no hay login
    canActivate: [validaruserGuard], 
    children: [
      // Si ya bloqueaste arriba, no hace falta bloquear uno por uno, pero lo dejamos por seguridad
      { path: 'dashboard', loadComponent: () => import('./modulos/dashboard/dashboard').then((m: any) => m.Dashboard || m.DashboardComponent), canActivate: [validaruserGuard] },
      { path: 'productos', loadComponent: () => import('./modulos/productos/producto').then((m: any) => m.Producto || m.Productos || m.ProductoComponent), canActivate: [validaruserGuard] },
      { path: 'ventas', loadComponent: () => import('./modulos/ventas/ventas').then((m: any) => m.Ventas || m.VentasComponent), canActivate: [validaruserGuard] },
      { path: 'compras', loadComponent: () => import('./modulos/compras/compras').then((m: any) => m.Compras || m.ComprasComponent), canActivate: [validaruserGuard] },
      { path: 'pedidos', loadComponent: () => import('./modulos/pedidos/pedidos').then((m: any) => m.Pedidos || m.PedidosComponent), canActivate: [validaruserGuard] },
      { path: 'pedidosins', loadComponent: () => import('./modulos/pedidos/pedidos').then((m: any) => m.Pedidos || m.PedidosinsertarComponent), canActivate: [validaruserGuard] },
      { path: 'categorias', loadComponent: () => import('./modulos/categoria/categoria').then((m: any) => m.Categoria || m.CategoriaComponent), canActivate: [validaruserGuard] },
      { path: 'proveedores', loadComponent: () => import('./modulos/proveedores/proveedores').then((m: any) => m.Proveedores || m.ProveedoresComponent), canActivate: [validaruserGuard] },
      { path: 'reportes', loadComponent: () => import('./modulos/reportes/reportes').then((m: any) => m.Reportes || m.ReportesComponent), canActivate: [validaruserGuard] },
      { path: 'configuracion', loadComponent: () => import('./modulos/configuracion/configuracion').then((m: any) => m.Configuracion || m.ConfiguracionComponent), canActivate: [validaruserGuard] },
    ]
  },
  
  // 3. Ruta de Error 404
  { 
    path: '**', 
    loadComponent: () => import('./modulos/no-encontro/no-encontro').then((m: any) => m.NoEncontro || m.NoEncontroComponent)
  }
];