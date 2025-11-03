import { Component, signal, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { NavbarComponent } from './shared/components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    
    <main class="app-main">
      <div class="app-container">
        <router-outlet></router-outlet>
      </div>
    </main>
  `,
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('pedidos-web');
  
  private iconRegistry = inject(MatIconRegistry);
  private sanitizer = inject(DomSanitizer);
  
  ngOnInit() {
    this.iconRegistry.setDefaultFontSetClass('material-symbols-outlined');
  }
}
