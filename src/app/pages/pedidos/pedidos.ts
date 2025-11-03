import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { PedidoDto } from '../../core/models';
import { Pedidos } from '../../core/services/pedidos';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { PedidoModalComponent } from '../../shared/components/pedido-modal/pedido-modal.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    LoadingComponent,
  ],
  templateUrl: './pedidos.html',
  styleUrls: ['./pedidos.scss'],
})
export class PedidosComponent implements OnInit {
  pedidos$!: Observable<PedidoDto[]>;
  displayedColumns: string[] = ['id', 'cliente', 'pago', 'valorTotal', 'actions'];

  constructor(private pedidoService: Pedidos, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.pedidos$ = this.pedidoService.getPedidos();
  }

  openAddPedidoModal(): void {
    const dialogRef = this.dialog.open(PedidoModalComponent, {
      width: '800px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      disableClose: false,
      autoFocus: true,
      restoreFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.pedidos$ = this.pedidoService.getPedidos();
      }
    });
  }

  editPedido(pedido: PedidoDto): void {
    const dialogRef = this.dialog.open(PedidoModalComponent, {
      width: '90%',
      maxWidth: '1200px',
      height: '90%',
      maxHeight: '800px',
      disableClose: true,
      data: { pedido, isEdit: true },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.pedidos$ = this.pedidoService.getPedidos();
      }
    });
  }

  deletePedido(pedido: PedidoDto): void {
    Swal.fire({
      title: 'Excluir Pedido',
      html: `
        <div style="text-align: left; margin: 20px 0;">
          <p><strong>Tem certeza que deseja excluir este pedido?</strong></p>
          <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <p><strong>ID:</strong> #${pedido.id}</p>
            <p><strong>Cliente:</strong> ${pedido.nomeCliente}</p>
            <p><strong>Email:</strong> ${pedido.emailCliente}</p>
            <p><strong>Valor Total:</strong> ${pedido.valorTotal.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}</p>
            <p><strong>Status:</strong> ${pedido.pago ? 'Pago' : 'Pendente'}</p>
          </div>
          <p style="color: #dc3545; font-weight: 500;">⚠️ Esta ação não pode ser desfeita!</p>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sim, excluir!',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      focusCancel: true,
      customClass: {
        popup: 'swal-wide',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.executarExclusao(pedido);
      }
    });
  }

  private executarExclusao(pedido: PedidoDto): void {
    Swal.fire({
      title: 'Excluindo pedido...',
      text: 'Por favor, aguarde.',
      icon: 'info',
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    this.pedidoService.removerPedido(pedido.id).subscribe({
      next: () => {
        Swal.fire({
          title: 'Pedido Excluído!',
          html: `
            <div style="text-align: center;">
              <p>O pedido <strong>#${pedido.id}</strong> foi excluído com sucesso.</p>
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

        this.pedidos$ = this.pedidoService.getPedidos();
      },
      error: (error) => {
        Swal.fire({
          title: 'Erro ao Excluir',
          html: `
            <div style="text-align: center;">
              <p>Ocorreu um erro ao tentar excluir o pedido <strong>#${pedido.id}</strong>.</p>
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
      },
    });
  }
}
