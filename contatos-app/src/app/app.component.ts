import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar color="primary" class="mat-elevation-z2">
      <span class="title" aria-label="Título da aplicação">Contatos</span>
      <span class="spacer"></span>

      <!-- Toggle de tema (claro/escuro) -->
      <button
        mat-icon-button
        (click)="toggleTheme()"
        [attr.aria-label]="isDark ? 'Ativar tema claro' : 'Ativar tema escuro'">
        <mat-icon>{{ isDark ? 'light_mode' : 'dark_mode' }}</mat-icon>
      </button>

      <a mat-button routerLink="/contacts" aria-label="Ir para a lista de contatos">
        <mat-icon>list</mat-icon>
        <span class="link-text">Lista</span>
      </a>

      <a mat-raised-button color="accent" routerLink="/contacts/new" aria-label="Criar novo contato">
        <mat-icon>add</mat-icon>
        <span class="link-text">Novo</span>
      </a>
    </mat-toolbar>

    <main class="app-container">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .spacer { flex: 1 1 auto; }
    .title { font-weight: 600; }
    .link-text { margin-left: 6px; }
    .app-container { max-width: 1100px; margin: 16px auto; padding: 0 16px; }
  `]
})
export class AppComponent implements OnInit {
  isDark = false;

  ngOnInit(): void {
    this.isDark = localStorage.getItem('theme') === 'dark';
    this.applyTheme();
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    localStorage.setItem('theme', this.isDark ? 'dark' : 'light');
    this.applyTheme();
  }

  private applyTheme(): void {
    document.body.classList.toggle('dark-theme', this.isDark);
  }
}
