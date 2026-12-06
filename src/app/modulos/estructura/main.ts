import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router'; // 1. Importamos las directivas de rutas

@Component({
  selector: 'app-main',
  standalone: true, // Asegura que se comporte como componente standalone
  imports: [RouterOutlet, RouterLink, RouterLinkActive], // 2. Las añadimos aquí para que main.html pueda usarlas
  styleUrl: './main.css',
  templateUrl: './main.html',
})
export class Main {}
