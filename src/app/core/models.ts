export interface Produto {
  id: number;
  nomeProduto: string;
  valor: number;
}

export interface ItemPedidoDto {
  id: number;
  idProduto: number;
  nomeProduto: string;
  valorUnitario: number;
  quantidade: number;
}

export interface PedidoDto {
  id: number;
  nomeCliente: string;
  emailCliente: string;
  pago: boolean;
  valorTotal: number;
  itensPedido: ItemPedidoDto[];
}

export interface CriarItemRequest {
  idProduto: number;
  quantidade: number;
}

export interface CriarPedidoRequest {
  nomeCliente: string;
  emailCliente: string;
  pago: boolean;
  itens: CriarItemRequest[];
}

export interface AtualizarPedidoRequest extends CriarPedidoRequest {}
