import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ContactService } from './contact.service';

@Component({
  standalone: true,
  selector: 'app-contact-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  template: `
  <mat-card class="page">
    <mat-card-title>{{ isEdit ? 'Editar Contato' : 'Novo Contato' }}</mat-card-title>
    <mat-card-content>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form">
        <mat-form-field appearance="fill">
          <mat-label>Nome *</mat-label>
          <input matInput formControlName="name" />
        </mat-form-field>

        <mat-form-field appearance="fill">
          <mat-label>Email *</mat-label>
          <input matInput formControlName="email" />
        </mat-form-field>

        <mat-form-field appearance="fill">
          <mat-label>Telefone</mat-label>
          <input matInput formControlName="phone" />
        </mat-form-field>

        <mat-form-field appearance="fill">
          <mat-label>Empresa</mat-label>
          <input matInput formControlName="company" />
        </mat-form-field>

        <div class="actions">
          <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
            Salvar
          </button>
          <a mat-button routerLink="/contacts">Cancelar</a>
        </div>
      </form>

    </mat-card-content>
  </mat-card>
  `,
  styles: [`
    .page { padding: 16px; }
    .form { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .actions { grid-column: 1 / -1; display:flex; gap:12px; justify-content:flex-end; margin-top: 8px; }
    @media (max-width: 900px) { .form { grid-template-columns: 1fr; } }
  `]
})
export class ContactFormComponent implements OnInit {
  /** id do contato (string da rota). null => criação */
  private contactId: string | null = null;
  isEdit = false;

form = this.fb.nonNullable.group({
  name: ['', { validators: [Validators.required] }],
  email: ['', { validators: [Validators.required, Validators.email] }],
  phone: [''],
  company: [''],
});
  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar,
    private api: ContactService
  ) {}

  ngOnInit(): void {
    // rota de edição: /contacts/:id/edit
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.contactId = idParam;         // guarda como string (nada de Number())
      this.loadForEdit(idParam);
    } else {
      this.isEdit = false;
      this.contactId = null;            // criação
    }
  }

  private loadForEdit(id: string) {
    this.api.get(id).subscribe({
      next: (c) => this.form.patchValue(c),
      error: () => {
        this.snack.open('Contato não encontrado', 'Fechar', { duration: 3000 });
        this.router.navigate(['/contacts']);
      }
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue();

    if (this.isEdit && this.contactId) {
      // edição
      this.api.update(this.contactId, payload).subscribe({
        next: () => {
          this.snack.open('Contato atualizado!', 'OK', { duration: 2500 });
          this.router.navigate(['/contacts']);
        },
        error: e => this.snack.open(e.message || 'Erro ao atualizar', 'Fechar', { duration: 3000 })
      });
    } else {
      // criação
      this.api.create(payload).subscribe({
        next: () => {
          this.snack.open('Contato criado!', 'OK', { duration: 2500 });
          this.router.navigate(['/contacts']);
        },
        error: e => this.snack.open(e.message || 'Erro ao criar', 'Fechar', { duration: 3000 })
      });
    }
  }
}

