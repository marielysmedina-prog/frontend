import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../theme.service';

@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './configuracion.html',
  styleUrls: ['./configuracion.css']
})
export class Configuracion implements OnInit {
  tab = 'tienda';
  form = {
    nombreTienda: 'Beauty Glam Studio',
    nit: '900.123.456-1',
    email: 'contacto@beautyglam.com.co',
    telefono: '310 123 4567',
    direccion: 'Cra 15 # 88 - 64, Bogotá',
    moneda: 'COP - Peso Colombiano',
    iva: 19,
    alertaStock: 10,
    notifEmail: true,
    notifWhatsApp: true,
    modoOscuro: false
  };

  constructor(private theme: ThemeService) {}

  ngOnInit() {
    this.form.modoOscuro = this.theme.isDark();
  }

  setTab(t: string){ 
    this.tab = t; 
  }

  onToggleDark(){
    this.theme.toggleDark(this.form.modoOscuro);
  }

  guardar(){ 
    this.theme.toggleDark(this.form.modoOscuro);
    alert('¡Configuración guardada con éxito! ✨'); 
  }
}