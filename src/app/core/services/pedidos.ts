import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../tokens';
import { Observable } from 'rxjs';
import { PedidoDto, CriarPedidoRequest, AtualizarPedidoRequest } from '../models';

@Injectable({
  providedIn: 'root',
})
export class Pedidos {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getPedidos(): Observable<PedidoDto[]> {
    return this.http.get<PedidoDto[]>(`${this.baseUrl}/api/pedidos`);
  }

  getPedido(id: number): Observable<PedidoDto> {
    return this.http.get<PedidoDto>(`${this.baseUrl}/api/Pedidos/${id}`);
  }

  criarPedido(request: CriarPedidoRequest): Observable<PedidoDto> {
    return this.http.post<PedidoDto>(`${this.baseUrl}/api/pedidos`, request);
  }

  atualizarPedido(id: number, request: AtualizarPedidoRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/api/pedidos/${id}`, request);
  }

  removerPedido(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/pedidos/${id}`);
  }
}
