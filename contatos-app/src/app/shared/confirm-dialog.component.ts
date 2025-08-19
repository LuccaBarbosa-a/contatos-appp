import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title class="title">
      <mat-icon>warning_amber</mat-icon>
      Confirmar
    </h2>

    <div mat-dialog-content class="content">
      {{ data?.message || 'Confirmar ação?' }}
    </div>

    <div mat-dialog-actions class="actions">
      <button mat-button (click)="ref.close(false)">Cancelar</button>
      <button mat-raised-button color="warn" (click)="ref.close(true)">Excluir</button>
    </div>
  `,
  styles: [`
    :host { display:block; }
    .title {
      display:flex; align-items:center; gap:8px;
      justify-content:center; text-align:center;
    }
    .content {
      text-align:center; padding: 8px 0 16px; line-height:1.5;
    }
    .actions {
      display:flex; justify-content:center; gap:12px;
      padding-top: 8px;
    }
  `]
})
export class ConfirmDialogComponent {
  ref = inject(MatDialogRef<ConfirmDialogComponent>);
  data = inject(MAT_DIALOG_DATA, { optional: true });
}
