import { getPool, sql } from "@/lib/db";

// GET /api/marcas?q=texto&idEntidad=id (idEntidad es opcional)
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const texto = params.get("q") ?? "";
  const idEntidad = params.get("idEntidad");

  const pool = await getPool();
  const consulta = pool.request().input("texto", sql.VarChar, texto);
  let result;

  if (idEntidad) {
    result = await consulta.input("idEntidad", sql.Int, Number(idEntidad)).query(`
      SELECT DISTINCT m.MAR_Codigo, m.MAR_Descripcion
      FROM marcas m
      JOIN Productos p         ON p.ID_Marca = m.MAR_Codigo
      JOIN tfc_productos_rgb r ON r.id_producto_s = p.ID_Producto
      WHERE r.id_entidad = @idEntidad
        AND m.MAR_Descripcion LIKE @texto + '%';
    `);
  } else {
    // Sin proveedor
    result = await consulta.query(`
      SELECT MAR_Codigo, MAR_Descripcion
      FROM marcas
      WHERE MAR_Descripcion LIKE @texto + '%';
    `);
  }

  const marcas = result.recordset.map((fila) => ({
    idMarca: fila.MAR_Codigo,
    marca: fila.MAR_Descripcion,
  }));

  return Response.json(marcas);
}
