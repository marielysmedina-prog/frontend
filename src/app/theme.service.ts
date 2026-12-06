import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private key = 'beauty-dark-mode';

  constructor() {
    const saved = localStorage.getItem(this.key) === 'true';
    this.apply(saved);
  }

  isDark(): boolean {
    return localStorage.getItem(this.key) === 'true';
  }

  toggleDark(enable: boolean) {
    localStorage.setItem(this.key, String(enable));
    this.apply(enable);
  }

  private apply(enable: boolean) {
    if (enable) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }
}