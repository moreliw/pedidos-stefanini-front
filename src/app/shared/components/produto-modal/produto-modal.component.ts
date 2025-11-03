import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Produtos } from '../../../core/services/produtos';
import { Produto } from '../../../core/models';

@Component({
  selector: 'app-produto-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './produto-modal.component.html',
  styleUrls: ['./produto-modal.component.scss'],
})
export class ProdutoModalComponent implements OnInit {
  produtoForm: FormGroup;
  isSubmitting = false;
  isEditing = false;

  constructor(
    private fb: FormBuilder,
    private produtoService: Produtos,
    private dialogRef: MatDialogRef<ProdutoModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { produto?: Produto }
  ) {
    this.produtoForm = this.fb.group({
      nomeProduto: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(100),
          this.noWhitespaceValidator,
        ],
      ],
      valor: ['', [Validators.required, Validators.min(0.01), Validators.max(999999.99)]],
    });
  }

  ngOnInit(): void {
    if (this.data?.produto) {
      this.isEditing = true;
      this.produtoForm.patchValue({
        nomeProduto: this.data.produto.nomeProduto,
        valor: this.data.produto.valor,
      });
    }
  }

  private noWhitespaceValidator(control: any) {
    if (control.value && control.value.trim().length === 0) {
      return { whitespace: true };
    }
    return null;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.produtoForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;

      const formValue = this.produtoForm.value;
      const produto: Produto = {
        id: this.isEditing && this.data?.produto?.id ? this.data.produto.id : 0,
        nomeProduto: formValue.nomeProduto.trim(),
        valor: Number(formValue.valor),
      };

      if (this.isEditing && this.data?.produto?.id) {
        this.updateProduto(produto);
      } else {
        this.createProduto(produto);
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private createProduto(produto: Produto): void {
    this.produtoService.createProduto(produto).subscribe({
      next: (produto: Produto) => {
        this.isSubmitting = false;
        this.dialogRef.close(produto);
      },
      error: (error: any) => {
        this.isSubmitting = false;
      },
    });
  }

  private updateProduto(produto: Produto): void {
    if (!produto.id) return;

    this.produtoService.updateProduto(produto.id, produto).subscribe({
      next: (produto: Produto) => {
        this.isSubmitting = false;
        this.dialogRef.close(produto);
      },
      error: (error: any) => {
        this.isSubmitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.produtoForm.controls).forEach((key) => {
      const control = this.produtoForm.get(key);
      control?.markAsTouched();
    });
  }

  get modalTitle(): string {
    return this.isEditing ? 'Editar Produto' : 'Novo Produto';
  }

  get submitButtonText(): string {
    return this.isEditing ? 'Atualizar' : 'Salvar';
  }
}
