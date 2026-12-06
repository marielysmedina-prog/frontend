import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './reportes.html',
  styleUrls: ['./reportes.css']
})
export class Reportes implements OnInit {
  desde: string = '';
  hasta: string = '';
  periodoActivo: string = 'mes';
  cargando = true;

  kpi: any = { ingresos: 0, gastos: 0, ganancia: 0, margen: 0, iva: 0, transacciones: 0, ticket: 0 };
  tendencia: any[] = [];
  topProductos: any[] = [];
  categorias: any[] = [];
  alertas: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() { this.setPeriodo('mes'); }

  setPeriodo(tipo: string) {
    this.periodoActivo = tipo;
    const hoy = new Date();
    const fmt = (d: Date) => d.toISOString().split('T')[0];
    if (tipo === 'hoy') { this.desde = fmt(hoy); this.hasta = fmt(hoy); }
    if (tipo === 'semana') { const ini = new Date(); ini.setDate(hoy.getDate() - 7); this.desde = fmt(ini); this.hasta = fmt(hoy); }
    if (tipo === 'mes') { this.desde = fmt(new Date(hoy.getFullYear(), hoy.getMonth(), 1)); this.hasta = fmt(hoy); }
    this.cargar();
  }

  cargar() {
    this.cargando = true;
    this.http.get<any>(`http://localhost/minimarket/backend/controladores/reportes.php?desde=${this.desde}&hasta=${this.hasta}`)
      .subscribe({
        next: (res) => {
          this.kpi = res.kpi;
          this.tendencia = res.tendencia;
          this.topProductos = res.topProductos;
          this.categorias = res.categorias;
          this.alertas = res.alertas;
          this.cargando = false;
        },
        error: (e) => { console.log(e); this.cargando = false; }
      });
  }

  // Para la gráfica: calculamos el alto de cada barra
  get maxValor() { return Math.max(...this.tendencia.map(t => Math.max(t.ingresos, t.gastos)), 1); }
  get fraseGanancia() {
    if (this.kpi.ganancia > 0) return `Vas ganando $${this.kpi.ganancia.toLocaleString()} en este periodo. ¡Sigue así! 🎉`;
    if (this.kpi.ganancia < 0) return `En este periodo invertiste más de lo que vendiste. Es normal si surtiste inventario.`;
    return `Estás en punto de equilibrio.`;
  }
  exportar() { window.print(); }
}