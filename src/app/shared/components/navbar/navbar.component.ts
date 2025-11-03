import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule, CommonModule],
  template: `
    <nav class="navbar">
      <div class="navbar-container">
        <a routerLink="/" class="navbar-brand"> Pedidos Stefanini </a>

        <div class="navbar-nav">
          <a
            routerLink="/pedidos"
            class="nav-item"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: false }"
          >
            Pedidos
          </a>
          <a routerLink="/produtos" class="nav-item" routerLinkActive="active"> Produtos </a>
        </div>
      </div>
    </nav>
  `,
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {}
