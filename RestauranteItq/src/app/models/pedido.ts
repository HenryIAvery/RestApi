export interface Pedido {
  id: number;
  mesa: number;
  estado: string;
  total: number;
  observacion?: string | null;
  fecha?: string;
}

export interface ItemPedidoRequest {
  platoId: number;
  cantidad: number;
}

export interface CrearPedidoRequest {
  mesaNumero: number;
  observacion: string | null;
  items: ItemPedidoRequest[];
}
