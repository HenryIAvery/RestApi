using RestApi.Entidades;

public class PlatoServicio(IPlatoRepositorio repo)
{
    public async Task<List<Plato>> ObtenerTodosAsync()
    {

        return await repo.ObtenerTodosAsync();
    }

    public async Task<int> AgregarAsync(Plato p)
    {
        ValidarPlato(p);
        return await repo.AgregarAsync(p);
    }

    public async Task<bool> ActualizarAsync(Plato p)
    {
        ValidarPlato(p);
        return await repo.ActualizarAsync(p);
    }

    private static void ValidarPlato(Plato p)
    {
        if (string.IsNullOrWhiteSpace(p.Nombre))
            throw new ArgumentException("El nombre del plato es obligatorio.");

        if (p.Precio <= 0)
            throw new ArgumentException("El precio del plato debe ser mayor a 0.");

        if (p.CategoriaId <= 0)
            throw new ArgumentException("La categoría del plato no es válida.");
    }

    public async Task<bool> EliminarAsync(int id)
    {
        // Aquí podrías validar reglas de negocio en el futuro
        return await repo.EliminarAsync(id);
    }

    public async Task<Plato?> ObtenerPorIdAsync(int id)
    {
        return await repo.ObtenerPorIdAsync(id);
    }
    public async Task<List<Plato>> ObtenerPorCategoriaAsync(int categoriaId)
    {
        return await repo.ObtenerPorCategoriaAsync(categoriaId);
    }
}
