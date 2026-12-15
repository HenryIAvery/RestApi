using RestApi.Datos;
using RestApi.Entidades;

namespace RestApi.Negocio;

public class PedidoServicio(
    IPedidoRepositorio pedidos,
    IMesaRepositorio mesas,
    IPlatoRepositorio platos)
{
    public Task<List<Pedido>> ListarAsync(string? estado = null) =>
        pedidos.ListarAsync(estado);

    public async Task<List<PedidoDto>> ListarActivosAsync()
    {
        var activos = await pedidos.ListarActivosAsync();
        return activos.Select(p => MapearDto(p)).ToList();
    }

    public async Task<Pedido> ObtenerAsync(int id) =>
        await pedidos.ObtenerPorIdAsync(id)
        ?? throw new KeyNotFoundException($"No existe el pedido {id}.");

    public async Task<PedidoDto> ObtenerEstadoAsync(int id) =>
        MapearDto(await ObtenerAsync(id));

    public async Task<PedidoDto> CrearAsync(CrearPedidoRequest req)
    {
        if (req.Items is null || req.Items.Count == 0)
            throw new ArgumentException("El pedido debe tener al menos un plato.");

        if (req.MesaNumero <= 0)
            throw new ArgumentException("El número de mesa debe ser mayor a 0.");

        var observacion = string.IsNullOrWhiteSpace(req.Observacion)
            ? null
            : req.Observacion.Trim();

        if (observacion is not null && observacion.Length > 200)
            throw new ArgumentException("La observación no puede superar los 200 caracteres.");

        var mesa = await mesas.ObtenerPorNumeroAsync(req.MesaNumero)
            ?? throw new KeyNotFoundException($"No existe la mesa {req.MesaNumero}.");

        var pedido = new Pedido
        {
            MesaId = mesa.Id,
            Fecha = DateTime.Now,
            Estado = "Pendiente",
            Observacion = observacion
        };

        foreach (var item in req.Items)
        {
            if (item.Cantidad <= 0)
                throw new ArgumentException("La cantidad de cada plato debe ser mayor a 0.");

            // El precio SIEMPRE se toma de la base de datos (y solo platos disponibles)
            var plato = await platos.ObtenerPorIdAsync(item.PlatoId)
                ?? throw new KeyNotFoundException(
                    $"El plato {item.PlatoId} no existe o no está disponible.");

            pedido.Detalles.Add(new DetallePedido
            {
                PlatoId = plato.Id,
                Cantidad = item.Cantidad,
                PrecioUnitario = plato.Precio
            });
        }

        await pedidos.AgregarAsync(pedido);
        return MapearDto(pedido, mesa.Numero);
    }

    public async Task<PedidoDto> AvanzarAsync(int id, string rol)
    {
        var pedido = await ObtenerAsync(id);

        // Flujo de estados y qué rol puede hacer cada transición:
        // Pendiente     → Confirmado    (Mesero)
        // Confirmado    → EnPreparacion (Cocina)
        // EnPreparacion → Listo         (Cocina)
        // Listo         → Entregado     (Mesero)
        var (siguiente, rolRequerido) = pedido.Estado switch
        {
            "Pendiente"     => ("Confirmado",    Roles.Mesero),
            "Confirmado"    => ("EnPreparacion", Roles.Cocina),
            "EnPreparacion" => ("Listo",         Roles.Cocina),
            "Listo"         => ("Entregado",     Roles.Mesero),
            "Entregado"     => throw new InvalidOperationException(
                                   "El pedido ya fue entregado y no puede avanzar más."),
            _               => throw new InvalidOperationException(
                                   $"Estado desconocido: {pedido.Estado}.")
        };

        if (rol != rolRequerido)
            throw new UnauthorizedAccessException(
                $"Ahora le toca a: {rolRequerido}.");

        pedido.Estado = siguiente;
        await pedidos.GuardarCambiosAsync();
        return MapearDto(pedido);
    }

    private static PedidoDto MapearDto(Pedido p, int? mesaNumero = null) =>
        new(
            p.Id,
            mesaNumero ?? p.Mesa?.Numero ?? p.MesaId,
            p.Estado,
            p.Detalles.Sum(d => d.Cantidad * d.PrecioUnitario),
            p.Observacion,
            p.Fecha
        );
}
