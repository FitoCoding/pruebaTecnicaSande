
-- Endpoint 1

-- no sabia como buscar los que empiezan con cierto tipo en SQL Server y aprendi que % se une al texto con +
SELECT id_entidad, Gana_rut, abreviacion, razon_social
FROM entidad
WHERE Tipo = 1
  AND gana_secuencia = '001'
  AND abreviacion LIKE @texto + '%';


-- Endpoint 2

-- Sin proveedor
SELECT MAR_Codigo, MAR_Descripcion
FROM marcas
WHERE MAR_Descripcion LIKE @texto + '%';

-- Con proveedor
SELECT DISTINCT m.MAR_Codigo, m.MAR_Descripcion
FROM marcas m
JOIN Productos p         ON p.ID_Marca = m.MAR_Codigo
JOIN tfc_productos_rgb r ON r.id_producto_s = p.ID_Producto
WHERE r.id_entidad = @idEntidad
  AND m.MAR_Descripcion LIKE @texto + '%';


-- Endpoint 3

-- no sabia como recibir las casillas de Tipo y Situacion y lo más intuitivo que encontré
-- fue un parametro BIT por cada casilla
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


-- Endpoint 4

-- no sabia que el comando lógico != se escribía <> en SQL Server

SELECT id_producto, codigo_prod, code, brand, descrip_prod
FROM tfc_vista_maestro_productos
WHERE id_producto <> @excluirId
  AND codigo_prod LIKE @texto + '%';
