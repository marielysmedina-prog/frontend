import { Injectable } from '@angular/core'; 
// Injectable = Le dice a Angular que esta clase se puede inyectar
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root' // Disponible en toda la app
})
export class validaruserGuard implements CanActivate {

  id_user: any; // Aqui guardamos el id que viene del login

  // Router = nos permite redirigir a otra pagina con navigate
  constructor(private router:Router){}

  // canActivate = Este metodo se ejecuta ANTES de entrar a una pestaña
  // Si devuelve true = deja entrar. Si devuelve false = bloquea
  canActivate(
    route: ActivatedRouteSnapshot, // Info de la ruta a la que quiere ir
    state: RouterStateSnapshot // Info del estado del router
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {

    // Buscamos el id que guardamos cuando hicimos login
    // Ese id lo guardamos con sessionStorage.setItem('id', ...)
    this.id_user = sessionStorage.getItem('id');

    // Si no hay id, significa que no ha hecho login
    // null = nunca ha entrado, "" = vacio
    if(this.id_user == null || this.id_user == ""){
      // Lo mandamos de vuelta al login
      this.router.navigate(['login']);
      return false; // BLOQUEA la pestaña
    }

    return true; // DEJA PASAR a la pestaña
  }
}