import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NgFor, NgIf, AsyncPipe, CurrencyPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Produtos as ProdutosService } from '../../core/services/produtos';
import { Pedidos as PedidosService } from '../../core/services/pedidos';
import { Produto, CriarPedidoRequest, CriarItemRequest } from '../../core/models';

@Component({
  selector: 'app-pedido-form',
  imports: [
    ReactiveFormsModule,
    NgFor,
    NgIf,
    AsyncPipe,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatSnackBarModule,
    CurrencyPipe,
  ],
  templateUrl: './pedido-form.html',
  styleUrls: ['./pedido-form.scss'],
})
export class PedidoForm {
  private readonly fb = inject(FormBuilder);
  private readonly produtosService = inject(ProdutosService);
  private readonly pedidosService = inject(PedidosService);
  private readonly snack = inject(MatSnackBar);
  private readonly router = inject(Router);

  protected readonly produtos$ = this.produtosService.getProdutos();
  protected readonly displayedColumns = ['produto', 'quantidade', 'valorUnitario', 'total'];
  protected readonly itens = signal<CriarItemRequest[]>([]);

  form = this.fb.group({
    nomeCliente: ['', [Validators.required, Validators.minLength(2)]],
    emailCliente: ['', [Validators.required, Validators.email]],
    pago: [false],
    idProduto: [null as number | null, [Validators.required]],
    quantidade: [1, [Validators.required, Validators.min(1)]],
  });

  addItem(produtos: Produto[]) {
    const idProduto = this.form.value.idProduto as number | null;
    const quantidade = this.form.value.quantidade as number;
    if (!idProduto || quantidade < 1) return;
    const produto = produtos.find((p) => p.id === idProduto);
    if (!produto) return;
    this.itens.update((list) => [...list, { idProduto, quantidade }]);
    this.form.patchValue({ idProduto: null, quantidade: 1 });
  }

  getTotalItens(): number {
    return this.itens().reduce((total, item) => total + item.quantidade, 0);
  }

  getValorTotalSync(produtos: Produto[]): number {
    return this.itens().reduce((total, item) => {
      const produto = produtos.find((p) => p.id === item.idProduto);
      return total + item.quantidade * (produto?.valor || 0);
    }, 0);
  }

  removeItem(index: number) {
    this.itens.update((list) => list.filter((_, i) => i !== index));
  }

  async submit() {
    if (this.form.invalid || this.itens().length === 0) {
      this.snack.open('Preencha os dados e adicione pelo menos 1 item.', 'OK', { duration: 3000 });
      return;
    }

    const payload: CriarPedidoRequest = {
      nomeCliente: this.form.value.nomeCliente!,
      emailCliente: this.form.value.emailCliente!,
      pago: !!this.form.value.pago,
      itens: this.itens(),
    };
    try {
      await this.pedidosService.criarPedido(payload).toPromise();
      this.snack.open('Pedido criado com sucesso!', 'OK', { duration: 3000 });
      this.router.navigateByUrl('/pedidos');
    } catch (err) {
      this.snack.open('Falha ao criar pedido.', 'OK', { duration: 3000 });
    }
  }

  cancelar() {
    this.router.navigateByUrl('/pedidos');
  }

  produtoNome(item: CriarItemRequest, produtos: Produto[] | null): string {
    const p = produtos?.find((pp) => pp.id === item.idProduto);
    return p?.nomeProduto ?? '—';
  }

  produtoValor(item: CriarItemRequest, produtos: Produto[] | null): number {
    const p = produtos?.find((pp) => pp.id === item.idProduto);
    return p?.valor ?? 0;
  }
}
