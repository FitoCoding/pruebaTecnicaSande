import { getPool, sql } from "@/lib/db";

// GET /api/productos/consulta?idEntidad=id&marca=m&minClientes=c&tipos=G,P,R,S&situaciones=#,A,C,D,I
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const idEntidad = params.get("idEntidad");
  const marca = params.get("marca");
  const minClientes = Number(params.get("minClientes") ?? 0);
  const tipos = (params.get("tipos") ?? "").split(",");
  const situaciones = (params.get("situaciones") ?? "").split(",");

  if (!idEntidad || !marca) {
    return Response.json({ error: "Debe indicar proveedor y marca." }, { status: 400 });
  }

  const pool = await getPool();
  const result = await pool
    .request()
    .input("idEntidad", sql.Int, Number(idEntidad))
    .input("marca", sql.VarChar, marca)
    .input("minClientes", sql.Int, minClientes)
    .input("tipoG", sql.Bit, tipos.includes("G"))
    .input("tipoP", sql.Bit, tipos.includes("P"))
    .input("tipoR", sql.Bit, tipos.includes("R"))
    .input("tipoS", sql.Bit, tipos.includes("S"))
    .input("sitNum", sql.Bit, situaciones.includes("#"))
    .input("sitA", sql.Bit, situaciones.includes("A"))
    .input("sitC", sql.Bit, situaciones.includes("C"))
    .input("sitD", sql.Bit, situaciones.includes("D"))
    .input("sitI", sql.Bit, situaciones.includes("I"))
    .query(`
      SELECT id_producto, id_entidad, seccion, categoria,
             codigo_prod, code, descrip_prod, ncli,
             tipo_producto, id_situacion, fib, marca,
             stocke + stockt2 + stockt7 + stockl3 AS stockTotal
      FROM tfc_vista_maestro_productos
      WHERE id_entidad = @idEntidad
        AND marca = @marca
        AND ncli >= @minClientes
        AND (   (@tipoG = 1 AND tipo_producto = 'G')
             OR (@tipoP = 1 AND tipo_producto = 'P')
             OR (@tipoR = 1 AND tipo_producto = 'R')
             OR (@tipoS = 1 AND tipo_producto = 'S'))
        AND (   (@sitNum = 1 AND id_situacion = '#')
             OR (@sitA   = 1 AND id_situacion = 'A')
             OR (@sitC   = 1 AND id_situacion = 'C')
             OR (@sitD   = 1 AND id_situacion = 'D')
             OR (@sitI   = 1 AND id_situacion = 'I'));
    `);

  const items = result.recordset.map((fila) => ({
    idProducto: fila.id_producto,
    idEntidad: fila.id_entidad,
    seccion: fila.seccion,
    categoria: fila.categoria,
    codigo: fila.codigo_prod,
    code: fila.code,
    producto: fila.descrip_prod,
    nClientes: fila.ncli,
    tipo: fila.tipo_producto,
    situacion: fila.id_situacion,
    fui: fila.fib,
    marca: fila.marca,
    stockTotal: fila.stockTotal,
    codigoN: null,
  }));

  return Response.json({ total: items.length, items });
}
