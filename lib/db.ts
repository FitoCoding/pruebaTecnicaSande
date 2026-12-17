import sql from "mssql";

const config: sql.config = {
  server: process.env.DB_SERVER ?? "",
  port: Number(process.env.DB_PORT ?? 1433),
  database: process.env.DB_DATABASE ?? "",
  user: process.env.DB_USER ?? "",
  password: process.env.DB_PASSWORD ?? "",
  options: {
    encrypt: true,
    trustServerCertificate: true,
  },
};

let pool: Promise<sql.ConnectionPool> | undefined;

export function getPool() {
  if (!pool) {
    pool = new sql.ConnectionPool(config).connect();
  }
  return pool;
}

export { sql };
