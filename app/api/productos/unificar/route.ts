import { getPool, sql } from "@/lib/db";

type Unificacion = {
  idProductoOrigen: number;
  idEntidadOrigen: number;
  idProductoDestino: number;
};

// POST /api/productos/unificar
export async function POST(request: Request) {
  const body = await request.json();
  const unificaciones: Unificacion[] = body.unificaciones ?? [];

  const pool = await getPool();
  const resultados = [];

  for (const fila of unificaciones) {
    try {
      await pool
        .request()
        .input("idOrigen", sql.Int, fila.idProductoOrigen)
        .input("idProveedor", sql.Int, fila.idEntidadOrigen)
        .input("idDestino", sql.Int, fila.idProductoDestino)
        .query("EXEC unificarProducto @idOrigen, @idProveedor, @idDestino;");

      resultados.push({ idProductoOrigen: fila.idProductoOrigen, ok: true });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "Error desconocido";
      resultados.push({ idProductoOrigen: fila.idProductoOrigen, ok: false, error: mensaje });
    }
  }

  return Response.json({ resultados });
}
