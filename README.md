# Unificacion de productos

- **Frontend:** React (Next.js), en `app/page.tsx`
- **Backend API REST:** rutas de Next.js en `app/api/`
- **Base de datos:** SQL Server, con la libreria `mssql`
- **Scripts SQL:** carpeta `sql/`

## Requisitos

- Node.js 22 o superior
- Acceso a la base de datos SQL Server de la prueba

## Ejecucion

1. Crear el procedimiento almacenado ejecutando `sql/UnificarProducto.sql` en la base de datos por ejemplo en SSMS.

2. Copiar `.env.example` como `.env.local` y completar los datos de conexion:

   ```
   DB_SERVER=
   DB_PORT=1433
   DB_DATABASE=
   DB_USER=
   DB_PASSWORD=
   ```

3. Instalar dependencias y levantar el proyecto:

   ```
   npm install
   npm run dev
   ```

4. Abrir http://localhost:3000

## API

- `/api/proveedores`: busca proveedores.
- `/api/marcas`: busca marcas y si se indica un proveedor solo muestra las suyas.
- `/api/productos/consulta`: lista los productos de la tabla segun los filtros de la barra superior.
- `/api/productos/principales/buscar`: sugiere codigos principales para la columna CODIGO N.
- `/api/productos/unificar`: guarda las filas con CODIGO N asignado.

## Scripts SQL

- `sql/endpoints.sql`: las consultas de los endpoints GET.
- `sql/UnificarProducto.sql`: procedimiento que hace la unificacion de una fila dentro de una transaccion.
