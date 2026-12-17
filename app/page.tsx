"use client";

import { useState } from "react";

type Proveedor = { idEntidad: number; rut: string; abreviacion: string; razonSocial: string };
type Marca = { idMarca: number; marca: string };
type Principal = { idProducto: number; codigo: string; code: string; proveedor: string; producto: string };
type Producto = {
  idProducto: number;
  idEntidad: number;
  seccion: string;
  categoria: string;
  codigo: string;
  code: string;
  producto: string;
  nClientes: number;
  tipo: string;
  situacion: string;
  fui: string;
  marca: string;
  stockTotal: number;
};

const TIPOS = ["G", "P", "R", "S"];
const SITUACIONES = ["#", "A", "C", "D", "I"];

function alternar(lista: string[], valor: string) {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}

export default function Home() {
  // Barra superior
  const [textoMarca, setTextoMarca] = useState("");
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [textoProveedor, setTextoProveedor] = useState("");
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [minClientes, setMinClientes] = useState(0);
  const [tipos, setTipos] = useState(TIPOS);
  const [situaciones, setSituaciones] = useState(SITUACIONES);

  // tabla
  const [productos, setProductos] = useState<Producto[]>([]);
  const [textosN, setTextosN] = useState<Record<number, string>>({});
  const [sugerencias, setSugerencias] = useState<Record<number, Principal[]>>({});
  const [destinos, setDestinos] = useState<Record<number, Principal>>({});
  const [mensaje, setMensaje] = useState("");

  const proveedor = proveedores.find((p) => p.abreviacion === textoProveedor);

  async function cambiarProveedor(texto: string) {
    setTextoProveedor(texto);
    const respuesta = await fetch("/api/proveedores?" + new URLSearchParams({ q: texto }));
    setProveedores(await respuesta.json());
  }

  async function cambiarMarca(texto: string) {
    setTextoMarca(texto);
    const params = new URLSearchParams({ q: texto });
    if (proveedor) params.set("idEntidad", String(proveedor.idEntidad));
    const respuesta = await fetch("/api/marcas?" + params);
    setMarcas(await respuesta.json());
  }

  // Lupa
  async function buscar() {
    if (!proveedor || !textoMarca) {
      setMensaje("Seleccione un proveedor y una marca.");
      return;
    }
    const params = new URLSearchParams({
      idEntidad: String(proveedor.idEntidad),
      marca: textoMarca,
      minClientes: String(minClientes),
      tipos: tipos.join(","),
      situaciones: situaciones.join(","),
    });
    const respuesta = await fetch("/api/productos/consulta?" + params);
    const datos = await respuesta.json();
    setMensaje("");
    setProductos(datos.items);
    setTextosN({});
    setSugerencias({});
    setDestinos({});
  }

  // Columna CODIGO N
  async function cambiarCodigoN(producto: Producto, texto: string) {
    const id = producto.idProducto;
    setTextosN({ ...textosN, [id]: texto });

    const params = new URLSearchParams({ q: texto, excluirId: String(id) });
    const respuesta = await fetch("/api/productos/principales/buscar?" + params);
    const lista: Principal[] = await respuesta.json();
    setSugerencias({ ...sugerencias, [id]: lista });

    const nuevosDestinos = { ...destinos };
    const destino = lista.find((p) => p.codigo === texto);
    if (destino) {
      nuevosDestinos[id] = destino;
    } else {
      delete nuevosDestinos[id];
    }
    setDestinos(nuevosDestinos);
  }

  // guardar todas las filas que tienen un CODIGO N valido
  async function guardar() {
    const unificaciones = productos
      .filter((p) => destinos[p.idProducto])
      .map((p) => ({
        idProductoOrigen: p.idProducto,
        idEntidadOrigen: p.idEntidad,
        idProductoDestino: destinos[p.idProducto].idProducto,
      }));

    if (unificaciones.length === 0) {
      setMensaje("No hay filas con CODIGO N valido.");
      return;
    }

    const respuesta = await fetch("/api/productos/unificar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unificaciones }),
    });
    const datos = await respuesta.json();

    const errores = datos.resultados.filter((r: { ok: boolean }) => !r.ok);
    const correctas = datos.resultados.length - errores.length;
    const detalle = errores.map((r: { idProductoOrigen: number; error: string }) => `${r.idProductoOrigen}: ${r.error}`);

    await buscar();
    setMensaje([`Unificados: ${correctas}. Con error: ${errores.length}.`, ...detalle].join(" "));
  }

  return (
    <main>
      <h1>Unificacion de productos</h1>

      <section className="barra">
        <label>
          Marca
          <input list="lista-marcas" value={textoMarca} onChange={(e) => cambiarMarca(e.target.value)} />
          <datalist id="lista-marcas">
            {marcas.map((m) => (
              <option key={m.idMarca} value={m.marca} />
            ))}
          </datalist>
        </label>

        <label>
          Proveedor
          <input list="lista-proveedores" value={textoProveedor} onChange={(e) => cambiarProveedor(e.target.value)} />
          <datalist id="lista-proveedores">
            {proveedores.map((p) => (
              <option key={p.idEntidad} value={p.abreviacion}>
                {p.razonSocial}
              </option>
            ))}
          </datalist>
        </label>

        <label>
          # Clientes minimo
          <input type="number" min={0} value={minClientes} onChange={(e) => setMinClientes(Number(e.target.value))} />
        </label>

        <fieldset>
          <legend>Tipo</legend>
          {TIPOS.map((t) => (
            <label key={t}>
              <input type="checkbox" checked={tipos.includes(t)} onChange={() => setTipos(alternar(tipos, t))} />
              {t}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>Situacion</legend>
          {SITUACIONES.map((s) => (
            <label key={s}>
              <input type="checkbox" checked={situaciones.includes(s)} onChange={() => setSituaciones(alternar(situaciones, s))} />
              {s}
            </label>
          ))}
        </fieldset>

        <button onClick={buscar}>Buscar</button>
        <button onClick={guardar}>Guardar</button>
      </section>

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <p>Total: {productos.length}</p>

      <table>
        <thead>
          <tr>
            <th>Seccion</th>
            <th>Categoria</th>
            <th>Codigo</th>
            <th>Code</th>
            <th>Producto</th>
            <th>#</th>
            <th>Tipo</th>
            <th>Situacion</th>
            <th>FUI</th>
            <th>Marca</th>
            <th>Stock</th>
            <th>CODIGO N</th>
            <th>Destino</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((p) => (
            <tr key={p.idProducto}>
              <td>{p.seccion}</td>
              <td>{p.categoria}</td>
              <td className="codigo">{p.codigo}</td>
              <td>{p.code}</td>
              <td>{p.producto}</td>
              <td>{p.nClientes}</td>
              <td>{p.tipo}</td>
              <td>{p.situacion}</td>
              <td>{p.fui}</td>
              <td>{p.marca}</td>
              <td>{p.stockTotal}</td>
              <td>
                <input
                  list={`sugerencias-${p.idProducto}`}
                  value={textosN[p.idProducto] ?? ""}
                  onChange={(e) => cambiarCodigoN(p, e.target.value)}
                />
                <datalist id={`sugerencias-${p.idProducto}`}>
                  {(sugerencias[p.idProducto] ?? []).map((s) => (
                    <option key={s.idProducto} value={s.codigo}>
                      {s.code} - {s.proveedor}
                    </option>
                  ))}
                </datalist>
              </td>
              <td>{destinos[p.idProducto] ? `${destinos[p.idProducto].proveedor} - ${destinos[p.idProducto].producto}` : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
