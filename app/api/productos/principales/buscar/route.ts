import { getPool, sql } from "@/lib/db";

// GET /api/productos/principales/buscar?q=texto&excluirId=idProdOrigen
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const texto = params.get("q") ?? "";
  const excluirId = Number(params.get("excluirId") ?? 0);

  const pool = await getPool();
  const result = await pool
    .request()
    .input("texto", sql.VarChar, texto)
    .input("excluirId", sql.Int, excluirId)
    .query(`
      SELECT id_producto, codigo_prod, code, brand, descrip_prod
      FROM tfc_vista_maestro_productos
      WHERE id_producto <> @excluirId
        AND codigo_prod LIKE @texto + '%';
    `);

  const principales = result.recordset.map((fila) => ({
    idProducto: fila.id_producto,
    codigo: fila.codigo_prod,
    code: fila.code,
    proveedor: fila.brand,
    producto: fila.descrip_prod,
  }));

  return Response.json(principales);
}
