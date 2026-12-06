import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './nav.html',
  styleUrl: './nav.css'
})
export class NavComponent implements OnInit {
  nombre: any = 'Usuario';
  rol: any = '';

  constructor(private router: Router){}

  ngOnInit(): void {
    this.nombre = localStorage.getItem('nombre') || localStorage.getItem('usuario') || 'Usuario';
    this.rol = localStorage.getItem('rol') || '';
  }

  cerrar(){
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}