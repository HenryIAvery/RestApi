namespace RestApi.Entidades;

// Lo que ENTRA al crear un pedido
public record ItemPedidoRequest(int PlatoId, int Cantidad);

public record CrearPedidoRequest(int MesaId, List<ItemPedidoRequest> Items);

// Lo que SALE en /pedidos/activos (resumen para Mesero y Cocina)
public record PedidoActivoDto(int Id, int Mesa, string Estado, decimal Total, DateTime Fecha);
