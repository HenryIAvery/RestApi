using System.Text;
using DotNetEnv;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using RestApi.Datos;
using RestApi.Endpoints;
using RestApi.Entidades;
using RestApi.Negocio;

// Carga variables desde .env si existe (sin fallar en producción cuando se usan variables de entorno del servidor)
Env.TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

var cn = builder.Configuration.GetConnectionString("ConexionRestaurante");
if (string.IsNullOrWhiteSpace(cn))
    cn = builder.Configuration["DB_CONNECTION"];

if (string.IsNullOrWhiteSpace(cn))
    throw new InvalidOperationException(
        "Falta la cadena de conexión 'ConexionRestaurante'. Configúrala en RestApi/.env o como variable de entorno.");

// 1. Inyectamos las dependencias desde nuestra nueva clase de extensión
builder.Services.AgregarServiciosRestaurante();

builder.Services.AddDbContext<RestauranteContext>(o =>
{
    o.UseMySql(cn, ServerVersion.AutoDetect(cn), mySql =>
        mySql.EnableRetryOnFailure(
            maxRetryCount: 5,
            maxRetryDelay: TimeSpan.FromSeconds(10),
            errorNumbersToAdd: null));

    if (builder.Environment.IsDevelopment())
    {
        o.LogTo(Console.WriteLine, LogLevel.Information);
    }
});

// NUEVO: servicios de usuarios
builder.Services.AddScoped<IUsuarioRepositorio, UsuarioRepositorio>();
builder.Services.AddScoped<UsuarioServicio>();

// NUEVO: los servicios del login
builder.Services.AddScoped<TokenServicio>();
builder.Services.AddScoped<AuthServicio>();

// Políticas de autorización
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("SoloAdmin",
        p => p.RequireRole(Roles.Administrador))
    .AddPolicy("AdminOMesero",
        p => p.RequireRole(Roles.Administrador, Roles.Mesero))
    .AddPolicy("Personal",
        p => p.RequireRole(Roles.Administrador,
                           Roles.Mesero, Roles.Cocina));

// Configuración de JWT
var jwt = builder.Configuration.GetSection("Jwt");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        // Deja "name" y "role" con el mismo nombre del token
        o.MapInboundClaims = false;

        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwt["Issuer"],
            ValidateAudience = true,
            ValidAudience = jwt["Audience"],
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero,      // vence a la hora exacta
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwt["Key"]!)),
            NameClaimType = "name",
            RoleClaimType = "role"
        };
    });

var origenesCors = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
if (origenesCors is null || origenesCors.Length == 0)
{
    var origenesTexto = builder.Configuration["Cors:AllowedOrigins"];
    origenesCors = string.IsNullOrWhiteSpace(origenesTexto)
        ? ["http://localhost:4200"]
        : origenesTexto.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
}

builder.Services.AddCors(o =>
    o.AddPolicy("Angular", p => p
        .WithOrigins(origenesCors)
        .AllowAnyHeader()
        .AllowAnyMethod()));

var app = builder.Build();

//ANGULAR
app.UseCors("Angular");

// SEGURIDAD (siempre antes de los endpoints)
app.UseAuthentication();   // ¿quién eres?   → 401
app.UseAuthorization();    // ¿qué puedes hacer? → 403

// ENDPOINTS DE LOGIN / AUTH
app.MapAuthEndpoints();

// ENDPOINTS DE PLATOS
app.MapPlatoEndpoints();

// ENDPOINTS DE CATEGORIAS
app.MapCategoriaEndpoints();

// ENDPOINTS DE MESAS
app.MapMesaEndpoints();

// ENDPOINTS DE USUARIOS
app.MapUsuarioEndpoints();

// ENDPOINTS DE PEDIDOS
app.MapPedidoEndpoints();

// ENDPOINTS DE REPORTES
app.MapReporteEndpoints();

app.Run();