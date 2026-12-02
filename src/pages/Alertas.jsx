import { Link } from 'react-router-dom'
import { api } from '../api'
import { useFetch } from '../lib/useFetch'
import EtiquetaStock from '../components/EtiquetaStock'
import { Cargando, ErrorCarga, Vacio } from '../components/Feedback'

export default function Alertas() {
  const { data, loading, error, reload } = useFetch(() => api.inventario.alertas(), [])

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Alertas de stock</h1>
          <p>Productos que llegaron a su stock mínimo o están por debajo. Ordenados del más urgente al menos urgente.</p>
        </div>
      </div>

      {loading && !data && <Cargando />}
      {error && <ErrorCarga error={error} onReintentar={reload} />}

      {data && data.length === 0 && <Vacio titulo="Todo el inventario está por encima de su stock mínimo." />}

      {data?.length > 0 && (
        <ul className="lista-alertas">
          {data.map((p) => {
            const faltan = p.stock_minimo - p.stock
            return (
              <li key={p.id} className="alerta">
                <EtiquetaStock stock={p.stock} minimo={p.stock_minimo} />
                <div className="alerta__texto">
                  <strong>{p.nombre}</strong>
                  <span className="secundario">
                    {p.codigo} · {p.categoria} · mínimo {p.stock_minimo}
                    {faltan > 0 ? ` · faltan ${faltan} para el mínimo` : ' · está justo en el mínimo'}
                  </span>
                </div>
                <div className="acciones">
                  <Link className="btn btn--secundario btn--chico" to={`/movimientos?producto=${p.id}`}>
                    Registrar entrada
                  </Link>
                  <Link className="btn btn--primario btn--chico" to={`/ordenes-compra?nueva=1&producto=${p.id}`}>
                    Pedir al proveedor
                  </Link>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
