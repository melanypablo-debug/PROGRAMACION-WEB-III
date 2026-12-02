import { Link } from 'react-router-dom'
import { api } from '../api'
import { useFetch } from '../lib/useFetch'
import EtiquetaStock from '../components/EtiquetaStock'
import { Cargando, ErrorCarga } from '../components/Feedback'

async function cargarResumen() {
  const [productos, alertas, proveedores, ordenes] = await Promise.all([
    api.productos.listar({ limite: 1 }),
    api.inventario.alertas(),
    api.proveedores.listar(),
    api.ordenes.listar()
  ])
  return {
    totalProductos: productos.total,
    alertas,
    totalProveedores: proveedores.length,
    ordenesPendientes: ordenes.filter((o) => o.estado === 'pendiente').length
  }
}

export default function Resumen() {
  const { data, loading, error, reload } = useFetch(cargarResumen, [])

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Inventario</h1>
          <p>El estado del almacén de un vistazo y lo que necesita atención hoy.</p>
        </div>
      </div>

      {loading && !data && <Cargando />}
      {error && <ErrorCarga error={error} onReintentar={reload} />}

      {data && (
        <>
          <ul className="resumen">
            <li>
              <Link to="/productos">
                <span className="etiqueta etiqueta--grande">{data.totalProductos}</span>
                <span>productos activos</span>
              </Link>
            </li>
            <li>
              <Link to="/alertas">
                <span className={`etiqueta etiqueta--grande${data.alertas.length > 0 ? ' etiqueta--bajo' : ''}`}>
                  {data.alertas.length}
                </span>
                <span>con stock bajo</span>
              </Link>
            </li>
            <li>
              <Link to="/proveedores">
                <span className="etiqueta etiqueta--grande">{data.totalProveedores}</span>
                <span>proveedores</span>
              </Link>
            </li>
            <li>
              <Link to="/ordenes-compra">
                <span className="etiqueta etiqueta--grande">{data.ordenesPendientes}</span>
                <span>órdenes pendientes de recibir</span>
              </Link>
            </li>
          </ul>

          <section className="panel" aria-labelledby="titulo-urgentes">
            <h2 id="titulo-urgentes">Lo más urgente de reponer</h2>
            {data.alertas.length === 0 ? (
              <p className="secundario">Ningún producto está en su stock mínimo.</p>
            ) : (
              <>
                <ul className="lista-alertas lista-alertas--simple">
                  {data.alertas.slice(0, 5).map((p) => (
                    <li key={p.id} className="alerta">
                      <EtiquetaStock stock={p.stock} minimo={p.stock_minimo} />
                      <div className="alerta__texto">
                        <strong>{p.nombre}</strong>
                        <span className="secundario">
                          {p.codigo} · mínimo {p.stock_minimo}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
                <p>
                  <Link to="/alertas">Ver todas las alertas</Link>
                </p>
              </>
            )}
          </section>
        </>
      )}
    </>
  )
}
