import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Contact } from './contact.model';
import { ContactService } from './contact.service';

import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';

@Component({
  standalone: true,
  selector: 'app-contacts-list',
  imports: [
    CommonModule, FormsModule, RouterLink,
    MatTableModule, MatFormFieldModule, MatInputModule,
    MatIconModule, MatButtonModule, MatSnackBarModule,
    MatDialogModule, MatCardModule, MatTooltipModule,
  ],
  template: `
  <mat-card class="page">
    <mat-card-title>Contatos</mat-card-title>
    <mat-card-content>

      <mat-form-field appearance="fill" class="w100">
        <mat-label>Buscar por nome ou email</mat-label>
        <input matInput [(ngModel)]="q" (ngModelChange)="page = 1; reload()">
        <button mat-icon-button matSuffix (click)="q=''; page=1; reload()" aria-label="Limpar" type="button">
          <mat-icon>close</mat-icon>
        </button>
      </mat-form-field>

      <div class="toolbar">
        <button mat-stroked-button (click)="toggleSort('name')" type="button">
          Ordenar por Nome ({{ sort==='name' ? order : '--' }})
        </button>
        <button mat-stroked-button (click)="toggleSort('email')" type="button">
          Ordenar por Email ({{ sort==='email' ? order : '--' }})
        </button>
        <span class="spacer"></span>
        <a mat-raised-button color="primary" routerLink="/contacts/new">
          <mat-icon>add</mat-icon> Novo
        </a>
      </div>

      <table mat-table [dataSource]="items" class="mat-elevation-z2 table">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Nome</th>
          <td mat-cell *matCellDef="let c">
            <img *ngIf="c.photo" [src]="c.photo" class="avatar-img">
            <span *ngIf="!c.photo" class="avatar">
              {{ (c.name || '?').charAt(0).toUpperCase() }}
            </span>
            {{ c.name }}
          </td>
        </ng-container>

        <ng-container matColumnDef="email">
          <th mat-header-cell *matHeaderCellDef>Email</th>
          <td mat-cell *matCellDef="let c">{{ c.email }}</td>
        </ng-container>

        <ng-container matColumnDef="phone">
          <th mat-header-cell *matHeaderCellDef>Telefone</th>
          <td mat-cell *matCellDef="let c">{{ c.phone || '-' }}</td>
        </ng-container>

        <ng-container matColumnDef="company">
          <th mat-header-cell *matHeaderCellDef>Empresa</th>
          <td mat-cell *matCellDef="let c">{{ c.company || '-' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let c">
            <a mat-icon-button color="primary"
               [routerLink]="['/contacts', c.id, 'edit']"
               matTooltip="Editar">
              <mat-icon>edit</mat-icon>
            </a>

            <button mat-icon-button color="warn"
                    (click)="confirmDelete(c)"
                    matTooltip="Excluir"
                    type="button">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols"></tr>

        <tr class="empty" *ngIf="items.length === 0">
          <td colspan="5">Nenhum contato encontrado.</td>
        </tr>
      </table>

      <div class="pager">
        <button mat-button [disabled]="page === 1" (click)="prev()" type="button">Anterior</button>
        <span>Página {{ page }} de {{ totalPages() }}</span>
        <button mat-button [disabled]="page >= totalPages()" (click)="next()" type="button">Próxima</button>

        <mat-form-field appearance="fill" class="itens-field">
          <mat-label>Itens</mat-label>
          <input matInput type="number" [(ngModel)]="limit" (ngModelChange)="onLimitChange()">
        </mat-form-field>
      </div>

    </mat-card-content>
  </mat-card>
`,
  styles: [`
    .page { padding: 12px; }
    .w100 { width: 100%; }
    .toolbar { display:flex; gap:12px; align-items:center; margin: 12px 0 16px; }
    .spacer { flex: 1 1 auto; }
    .table { width: 100%; margin-top: 8px; }
    .empty td { padding: 16px; text-align: center; opacity: .7; }
    .pager { display:flex; gap:12px; align-items:center; margin-top:16px; }
    .itens-field { width: 120px; }
  `]
})
export class ContactsListComponent implements OnInit {
  items: Contact[] = [];
  total = 0;

  q = '';
  page = 1;
  limit = 5;
  sort: 'name' | 'email' | '' = 'name';
  order: 'asc' | 'desc' = 'asc';
  cols = ['name', 'email', 'phone', 'company', 'actions'] as const;

  constructor(
    private api: ContactService,
    private snack: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit() { this.reload(); }

  reload() {
    this.api.list({
      page: this.page,
      limit: this.limit,
      q: this.q || undefined,
      sort: this.sort || undefined,
      order: this.order
    }).subscribe({
      next: r => {
        this.items = r.items;
        this.total = r.total;
      },
      error: e => this.snack.open(e.message || 'Erro ao carregar', 'Fechar', { duration: 3000 })
    });
  }

  totalPages() { return Math.max(1, Math.ceil(this.total / this.limit)); }

  toggleSort(field: 'name' | 'email') {
    if (this.sort === field) this.order = this.order === 'asc' ? 'desc' : 'asc';
    else { this.sort = field; this.order = 'asc'; }
    this.page = 1; this.reload();
  }

  prev() {
    if (this.page > 1) {
      this.page--;
      this.reload();
    }
  }

  next() {
    if (this.page < this.totalPages()) {
      this.page++;
      this.reload();
    }
  }

  onLimitChange() {
    this.page = 1;
    this.reload();
  }

  /** Mostra diálogo e exclui com id robusto (string/number). */
  confirmDelete(c: Contact): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      panelClass: 'center-dialog',
      width: '420px',
      maxWidth: '90vw',
      disableClose: true,
      data: { message: `Excluir ${c.name}?` }
    });

    ref.afterClosed().subscribe((ok: boolean) => {
      if (!ok) return;

      // aceita id string ou number
      const rawId = (c as any).id;
      const id = typeof rawId === 'string' ? rawId.trim() : rawId;

      if (id === undefined || id === null || id === '') {
        this.snack.open('Contato sem ID válido.', 'Fechar', { duration: 2500 });
        return;
      }

      this.api.remove(id as any).subscribe({
        next: () => {
          this.snack.open('Contato excluído com sucesso', 'OK', { duration: 2500 });
          this.reload();
        },
        error: (e) => {
          this.snack.open(e?.message || 'Falha ao excluir contato', 'Fechar', { duration: 3000 });
        }
      });
    });
  }
}
