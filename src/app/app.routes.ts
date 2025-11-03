import { Routes } from '@angular/router';
import { ProdutosComponent } from './pages/produtos/produtos';
import { PedidosComponent } from './pages/pedidos/pedidos';
import { PedidoForm } from './pages/pedido-form/pedido-form';

export const routes: Routes = [
  { path: '', redirectTo: 'pedidos', pathMatch: 'full' },
  { path: 'produtos', component: ProdutosComponent },
  { path: 'pedidos', component: PedidosComponent },
  { path: 'pedidos/novo', component: PedidoForm },
  { path: '**', redirectTo: 'pedidos' }
];
