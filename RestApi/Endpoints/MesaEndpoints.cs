using QRCoder;
using RestApi.Entidades;
using RestApi.Negocio;

namespace RestApi.Endpoints
{
    public static class MesaEndpoints
    {
        public static void MapMesaEndpoints(
            this IEndpointRouteBuilder app)
        {
            var g = app.MapGroup("/mesas");

            g.MapGet("", async (MesaServicio s) =>
                Results.Ok(await s.ListarAsync()))
             .RequireAuthorization("AdminOMesero");

            g.MapGet("/{id:int}", (int id, MesaServicio s) =>
                Respuestas.Manejar(async () =>
                    Results.Ok(await s.ObtenerAsync(id))))
             .RequireAuthorization("AdminOMesero");

            g.MapPost("", (Mesa m, MesaServicio s) =>
                Respuestas.Manejar(async () =>
                {
                    m.Id = await s.CrearAsync(m);
                    return Results.Created($"/mesas/{m.Id}", m);
                }))
             .RequireAuthorization("AdminOMesero");

            g.MapPut("/{id:int}", (int id, Mesa m, MesaServicio s) =>
                Respuestas.Manejar(async () =>
                {
                    m.Id = id;
                    await s.ActualizarAsync(m);
                    return Results.Ok(m);
                }))
             .RequireAuthorization("SoloAdmin");

            g.MapDelete("/{id:int}", (int id, MesaServicio s) =>
                Respuestas.Manejar(async () =>
                {
                    await s.EliminarAsync(id);
                    return Results.NoContent();
                }))
             .RequireAuthorization("SoloAdmin");

            g.MapGet("/{id:int}/qr", (int id, string? urlMenu, MesaServicio s, IConfiguration cfg) =>
                Respuestas.Manejar(async () =>
                {
                    var mesa = await s.ObtenerAsync(id);            // 404 si no existe

                    var destino = cfg["App:UrlMenu"]?.TrimEnd('/') ?? "https://capable-dieffenbachia-85b40d.netlify.app/menu";
                    if (!string.IsNullOrWhiteSpace(urlMenu) &&
                        Uri.TryCreate(urlMenu, UriKind.Absolute, out var uri) &&
                        (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps))
                    {
                        destino = urlMenu.TrimEnd('/');
                    }

                    var url = $"{destino}?mesa={mesa.Numero}";

                    using var gen = new QRCodeGenerator();
                    using var datos = gen.CreateQrCode(url, QRCodeGenerator.ECCLevel.Q);
                    var png = new PngByteQRCode(datos).GetGraphic(10);

                    return Results.File(png, "image/png", $"mesa-{mesa.Numero}.png");
                }))
             .RequireAuthorization("AdminOMesero");
        }
    }

}
