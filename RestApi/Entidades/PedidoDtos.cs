namespace RestApi.Entidades;

// Lo que ENTRA al crear un pedido
public record ItemPedidoRequest(int PlatoId, int Cantidad);

public record CrearPedidoRequest(
    int MesaNumero,
    string? Observacion,
    List<ItemPedidoRequest> Items);

// Lo que SALE al crear, avanzar o listar pedidos activos
public record PedidoDto(
    int Id,
    int Mesa,
    string Estado,
    decimal Total,
    string? Observacion,
    DateTime Fecha);
