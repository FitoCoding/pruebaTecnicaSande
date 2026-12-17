
CREATE PROCEDURE unificarProducto
    @idOrigen    INT,   -- codigo duplicado
    @idProveedor INT,   -- proveedor de ese codigo
    @idDestino   INT    -- CODIGO N
AS
BEGIN

    SET XACT_ABORT ON;

    -- no sabía como devolver un error al backend de forma estándar y aprendí que THROW corta la ejecución
    IF @idDestino = @idOrigen
        THROW 50001, 'CODIGO y CODIGO N no pueden ser iguales.', 1;

    DECLARE @codigoDestino CHAR(20);

    SELECT @codigoDestino = codigo_prod_p
    FROM tfc_productos_rgb
    WHERE id_producto_s = @idDestino AND id_prioridad = 1;

    IF @codigoDestino IS NULL
        THROW 50002, 'CODIGO N no existe como producto principal.', 1;

    BEGIN TRY
        BEGIN TRAN;

        -- el duplicado pasa a ser hijo del principal

        INSERT INTO TFC_Productos_Agrupados_RGB (id_producto, id_producto_madre, fecha_modificacion)
        VALUES (@idOrigen, @idDestino, GETDATE());

        -- duplicado como madre ahora apuntan al principal

        UPDATE TFC_Productos_Agrupados_Finales_RGB
        SET id_producto_madre = @idDestino, fecha_modificacion = GETDATE()
        WHERE id_producto_madre = @idOrigen;

        IF EXISTS (SELECT 1 FROM TFC_Productos_Agrupados_Finales_RGB WHERE id_producto = @idOrigen)
            UPDATE TFC_Productos_Agrupados_Finales_RGB
            SET id_producto_madre = @idDestino, fecha_modificacion = GETDATE()
            WHERE id_producto = @idOrigen;
        ELSE
            INSERT INTO TFC_Productos_Agrupados_Finales_RGB (id_producto, id_producto_madre, fecha_modificacion)
            VALUES (@idOrigen, @idDestino, GETDATE());

        -- el proveedor 2 queda como secundario del principal

        UPDATE tfc_productos_rgb
        SET id_prioridad  = 2,
            codigo_prod_p = @codigoDestino,
            id_producto_a = @idDestino,
            id_producto_s = @idDestino
        WHERE id_producto_s = @idOrigen AND id_entidad = @idProveedor;

        -- traspaso de stock

        DECLARE @stockE FLOAT, @stockT2 FLOAT, @stockT7 FLOAT, @stockL3 FLOAT;

        SELECT @stockE = stocke, @stockT2 = stockt2, @stockT7 = stockt7, @stockL3 = stockl3
        FROM tfc_vista_maestro_productos_stock
        WHERE id_producto = @idOrigen;

        IF @stockE > 0 OR @stockT2 > 0 OR @stockT7 > 0 OR @stockL3 > 0
        BEGIN
            -- No sabía que sumar sobre el valor actual evita perder stock si dos personas guardan al mismo tiempo que era un caso borde
            IF EXISTS (SELECT 1 FROM tfc_vista_maestro_productos_stock WHERE id_producto = @idDestino)
                UPDATE tfc_vista_maestro_productos_stock
                SET stocke  = stocke  + @stockE,
                    stockt2 = stockt2 + @stockT2,
                    stockt7 = stockt7 + @stockT7,
                    stockl3 = stockl3 + @stockL3
                WHERE id_producto = @idDestino;
            ELSE
                INSERT INTO tfc_vista_maestro_productos_stock (id_producto, stocke, stockt2, stockt7, stockl3)
                VALUES (@idDestino, @stockE, @stockT2, @stockT7, @stockL3);

            UPDATE tfc_vista_maestro_productos_stock
            SET stocke = 0, stockt2 = 0, stockt7 = 0, stockl3 = 0
            WHERE id_producto = @idOrigen;
        END

        COMMIT;
    END TRY
    BEGIN CATCH
        -- no sanía que @@TRANCOUNT indica si hay una transaccion abierta
        IF @@TRANCOUNT > 0 ROLLBACK;
        THROW;
    END CATCH
END;
