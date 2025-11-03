import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { Produto } from '../../core/models';
import { Produtos } from '../../core/services/produtos';
import { LoadingComponent } from '../../shared/components/loading/loading.component';

@Component({
  selector: 'app-produtos',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTableModule, LoadingComponent],
  templateUrl: './produtos.html',
  styleUrls: ['./produtos.scss'],
})
export class ProdutosComponent implements OnInit {
  produtos$!: Observable<Produto[]>;
  displayedColumns: string[] = ['id', 'nomeProduto', 'valor'];

  constructor(private produtoService: Produtos) {}

  ngOnInit(): void {
    this.loadProdutos();
  }

  private loadProdutos(): void {
    this.produtos$ = this.produtoService.getProdutos();
  }
}
