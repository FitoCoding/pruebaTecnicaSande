import { getPool, sql } from "@/lib/db";

// GET /api/proveedores?q=texto
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const texto = params.get("q") ?? "";

  const pool = await getPool();
  const result = await pool
    .request()
    .input("texto", sql.VarChar, texto)
    .query(`
      SELECT id_entidad, Gana_rut, abreviacion, razon_social
      FROM entidad
      WHERE Tipo = 1
        AND gana_secuencia = '001'
        AND abreviacion LIKE @texto + '%';
    `);

  const proveedores = result.recordset.map((fila) => ({
    idEntidad: fila.id_entidad,
    rut: fila.Gana_rut,
    abreviacion: fila.abreviacion,
    razonSocial: fila.razon_social,
  }));

  return Response.json(proveedores);
}
