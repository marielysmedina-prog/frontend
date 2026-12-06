import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  ventasHoy = 0;
  pedidosHoy = 0;
  stockCritico = 0;
  catalogo = 0;
  semana: any[] = [];
  masVendido: any[] = [];
  pedidos: any[] = [];
  maxSemana = 1;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(){
    fetch('https://localhost/minimarket/backend/controladores/dashboard.php')
      .then(r => r.json())
      .then(d => {
        if(d.resultado === 'ok'){
          this.ventasHoy = d.ventasHoy;
          this.pedidosHoy = d.pedidosHoy;
          this.stockCritico = d.stockCritico;
          this.catalogo = d.catalogo;
          this.semana = d.semana;
          this.masVendido = d.masVendido;
          this.pedidos = d.pedidos;
          this.maxSemana = Math.max(...this.semana.map(s => s.total), 1);
          // ESTA ES LA LINEA MAGICA QUE TE FALTABA
          this.cdr.detectChanges();
        }
      });
  }

  getPorcentaje(total: number){
    return (total / this.maxSemana) * 100;
  }
}