import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, NgFor, NgIf, AsyncPipe, CurrencyPipe } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { Produtos as ProdutosService } from '../../../core/services/produtos';
import { Pedidos as PedidosService } from '../../../core/services/pedidos';
import { Produto, CriarPedidoRequest, CriarItemRequest, PedidoDto } from '../../../core/models';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-pedido-modal',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatIconModule,
  ],
  templateUrl: './pedido-modal.component.html',
  styleUrls: ['./pedido-modal.component.scss'],
})
export class PedidoModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly produtosService = inject(ProdutosService);
  private readonly pedidosService = inject(PedidosService);
  private readonly dialogRef = inject(MatDialogRef<PedidoModalComponent>);
  private readonly data = inject(MAT_DIALOG_DATA, { optional: true });

  protected readonly produtos$ = this.produtosService.getProdutos();
  protected readonly produtos = signal<Produto[]>([]);
  protected readonly displayedColumns = [
    'produto',
    'quantidade',
    'valorUnitario',
    'total',
    'actions',
  ];
  protected readonly itens = signal<CriarItemRequest[]>([]);
  protected readonly isSubmitting = signal(false);
  protected readonly isEditMode = signal(false);
  protected readonly pedidoId = signal<number | null>(null);

  form = this.fb.group({
    nomeCliente: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100),
        this.noWhitespaceValidator,
      ],
    ],
    emailCliente: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    pago: [false],
    idProduto: [null as number | null, [Validators.required]],
    quantidade: [1, [Validators.required, Validators.min(1), Validators.max(999)]],
  });

  ngOnInit() {
    this.produtos$.subscribe((produtos) => {
      this.produtos.set(produtos);
    });

    if (this.data?.isEdit && this.data?.pedido) {
      this.isEditMode.set(true);
      this.pedidoId.set(this.data.pedido.id);
      this.pedidosService.getPedido(this.data.pedido.id).subscribe({
        next: (pedido) => this.loadPedidoData(pedido),
        error: () => this.loadPedidoData(this.data.pedido),
      });
    }
  }

  private loadPedidoData(pedido: PedidoDto): void {
    this.form.patchValue({
      nomeCliente: pedido.nomeCliente,
      emailCliente: pedido.emailCliente,
      pago: pedido.pago,
    });

    const itensConvertidos: CriarItemRequest[] = pedido.itensPedido.map((item: any) => ({
      idProduto: item.idProduto,
      quantidade: item.quantidade,
    }));

    this.itens.set(itensConvertidos);
  }

  private noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
    if (control.value && typeof control.value === 'string') {
      const isWhitespace = control.value.trim().length === 0;
      return isWhitespace ? { whitespace: true } : null;
    }
    return null;
  }

  private markFormGroupTouched() {
    Object.keys(this.form.controls).forEach((key) => {
      const control = this.form.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }

  produtoNome(item: CriarItemRequest, produtos: Produto[]): string {
    return produtos.find((p) => p.id === item.idProduto)?.nomeProduto || 'Produto não encontrado';
  }

  produtoValor(item: CriarItemRequest, produtos: Produto[]): number {
    return produtos.find((p) => p.id === item.idProduto)?.valor || 0;
  }

  addItem(produtos: Produto[]) {
    const idProdutoRaw = this.form.value.idProduto;
    const idProduto = idProdutoRaw ? Number(idProdutoRaw) : null;
    const quantidade = this.form.value.quantidade as number;

    if (quantidade < 1) {
      return;
    }

    if (!idProduto && this.itens().length > 0) {
      const ultimoItem = this.itens()[this.itens().length - 1];
      this.itens.update((list: CriarItemRequest[]) =>
        list.map((item: CriarItemRequest, index: number) =>
          index === list.length - 1 ? { ...item, quantidade: item.quantidade + quantidade } : item
        )
      );
      this.form.patchValue({ quantidade: 1 });
      return;
    }

    if (!idProduto) {
      return;
    }

    const produto = produtos.find((p) => p.id === idProduto);
    if (!produto) {
      return;
    }

    const itemExistente = this.itens().find(
      (item: CriarItemRequest) => item.idProduto === idProduto
    );
    if (itemExistente) {
      this.itens.update((list: CriarItemRequest[]) =>
        list.map((item: CriarItemRequest) =>
          item.idProduto === idProduto
            ? { ...item, quantidade: item.quantidade + quantidade }
            : item
        )
      );
    } else {
      this.itens.update((list: CriarItemRequest[]) => [...list, { idProduto, quantidade }]);
    }

    this.form.patchValue({ idProduto: null, quantidade: 1 });
  }

  getTotalItens(): number {
    return this.itens().reduce(
      (total: number, item: CriarItemRequest) => total + item.quantidade,
      0
    );
  }

  getValorTotalSync(produtos: Produto[]): number {
    return this.itens().reduce((total: number, item: CriarItemRequest) => {
      const produto = produtos.find((p) => p.id === item.idProduto);
      return total + (produto ? produto.valor * item.quantidade : 0);
    }, 0);
  }

  getProdutoNome(idProduto: number): string {
    const produto = this.produtos().find((p: Produto) => p.id === idProduto);
    return produto?.nomeProduto || 'Produto não encontrado';
  }

  getProdutoValor(idProduto: number): number {
    const produto = this.produtos().find((p: Produto) => p.id === idProduto);
    return produto?.valor || 0;
  }

  getItemTotal(item: { idProduto: number; quantidade: number }): number {
    const produto = this.produtos().find((p: Produto) => p.id === item.idProduto);
    return produto ? produto.valor * item.quantidade : 0;
  }

  trackByIndex(index: number): number {
    return index;
  }

  removeItem(index: number) {
    const item = this.itens()[index];
    if (item) {
      this.itens.update((list) => list.filter((_, i) => i !== index));
    }
  }

  isPedidoFormValid(): boolean {
    const nomeCliente = this.form.get('nomeCliente');
    const emailCliente = this.form.get('emailCliente');

    return !!(nomeCliente?.valid && emailCliente?.valid);
  }

  async submit() {
    this.markFormGroupTouched();
    if (!this.isPedidoFormValid()) {
      Swal.fire({
        title: 'Dados Incompletos',
        html: `
          <div style="text-align: left;">
            <p>Por favor, corrija os seguintes problemas:</p>
            <ul style="margin: 10px 0; padding-left: 20px;">
              ${
                this.form.get('nomeCliente')?.invalid
                  ? '<li>Nome do cliente é obrigatório</li>'
                  : ''
              }
              ${this.form.get('emailCliente')?.invalid ? '<li>Email válido é obrigatório</li>' : ''}
            </ul>
          </div>
        `,
        icon: 'warning',
        confirmButtonColor: '#f59e0b',
        confirmButtonText: 'Entendi',
      });
      return;
    }

    if (this.itens().length === 0) {
      Swal.fire({
        title: 'Nenhum Item Adicionado',
        text: 'Adicione pelo menos um item ao pedido antes de continuar.',
        icon: 'info',
        confirmButtonColor: '#3b82f6',
        confirmButtonText: 'OK',
      });
      return;
    }

    const totalItens = this.getTotalItens();
    const valorTotal = this.getValorTotalSync(this.produtos());
    const isEdit = this.isEditMode();

    const result = await Swal.fire({
      title: isEdit ? 'Confirmar Edição' : 'Confirmar Pedido',
      html: `
        <div style="text-align: left; margin: 20px 0;">
          <p><strong>${
            isEdit ? 'Confirma a edição deste pedido?' : 'Confirma a criação deste pedido?'
          }</strong></p>
          <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            ${isEdit ? `<p><strong>ID:</strong> #${this.pedidoId()}</p>` : ''}
            <p><strong>Cliente:</strong> ${this.form.value.nomeCliente}</p>
            <p><strong>Email:</strong> ${this.form.value.emailCliente}</p>
            <p><strong>Total de Itens:</strong> ${totalItens}</p>
            <p><strong>Valor Total:</strong> ${valorTotal.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}</p>
            <p><strong>Status:</strong> ${this.form.value.pago ? 'Pago' : 'Pendente'}</p>
          </div>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: isEdit ? 'Sim, salvar alterações!' : 'Sim, criar pedido!',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });

    if (!result.isConfirmed) {
      return;
    }

    this.isSubmitting.set(true);

    Swal.fire({
      title: isEdit ? 'Salvando alterações...' : 'Criando pedido...',
      text: 'Por favor, aguarde.',
      icon: 'info',
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    const payload: CriarPedidoRequest = {
      nomeCliente: this.form.value.nomeCliente!.trim(),
      emailCliente: this.form.value.emailCliente!.trim().toLowerCase(),
      pago: !!this.form.value.pago,
      itens: this.itens(),
    };

    try {
      if (isEdit) {
        await this.pedidosService.atualizarPedido(this.pedidoId()!, payload).toPromise();

        await Swal.fire({
          title: 'Pedido Atualizado!',
          html: `
            <div style="text-align: center;">
              <p>O pedido <strong>#${this.pedidoId()}</strong> foi atualizado com sucesso!</p>
              <div style="background: #d4edda; color: #155724; padding: 10px; border-radius: 5px; margin: 10px 0;">
                <strong>✅ Alterações salvas com sucesso!</strong>
              </div>
            </div>
          `,
          icon: 'success',
          confirmButtonColor: '#28a745',
          confirmButtonText: 'OK',
          timer: 3000,
          timerProgressBar: true,
        });
      } else {
        const pedidoCriado = await this.pedidosService.criarPedido(payload).toPromise();

        await Swal.fire({
          title: 'Pedido Criado!',
          html: `
            <div style="text-align: center;">
              <p>O pedido <strong>#${pedidoCriado?.id}</strong> foi criado com sucesso!</p>
              <div style="background: #d4edda; color: #155724; padding: 10px; border-radius: 5px; margin: 10px 0;">
                <strong>✅ Operação realizada com sucesso!</strong>
              </div>
            </div>
          `,
          icon: 'success',
          confirmButtonColor: '#28a745',
          confirmButtonText: 'OK',
          timer: 3000,
          timerProgressBar: true,
        });
      }

      this.dialogRef.close(true);
    } catch (err: any) {
      Swal.fire({
        title: `Erro ao ${isEdit ? 'Atualizar' : 'Criar'} Pedido`,
        html: `
          <div style="text-align: center;">
            <p>Ocorreu um erro ao tentar ${isEdit ? 'atualizar' : 'criar'} o pedido.</p>
            <div style="background: #f8d7da; color: #721c24; padding: 10px; border-radius: 5px; margin: 10px 0;">
              <strong>❌ Falha na operação</strong>
            </div>
            <p style="font-size: 0.9em; color: #6c757d;">Tente novamente ou entre em contato com o suporte.</p>
          </div>
        `,
        icon: 'error',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Entendi',
      });
    } finally {
      this.isSubmitting.set(false);
    }
  }

  cancel() {
    this.dialogRef.close(false);
  }
}
