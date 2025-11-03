import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../tokens';
import { Observable } from 'rxjs';
import { Produto } from '../models';

@Injectable({
  providedIn: 'root',
})
export class Produtos {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getProdutos(): Observable<Produto[]> {
    return this.http.get<Produto[]>(`${this.baseUrl}/api/produtos`);
  }

  createProduto(produto: Omit<Produto, 'id'>): Observable<Produto> {
    return this.http.post<Produto>(`${this.baseUrl}/api/produtos`, produto);
  }

  updateProduto(id: number, produto: Produto): Observable<Produto> {
    return this.http.put<Produto>(`${this.baseUrl}/api/produtos/${id}`, produto);
  }

  deleteProduto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/produtos/${id}`);
  }
}
