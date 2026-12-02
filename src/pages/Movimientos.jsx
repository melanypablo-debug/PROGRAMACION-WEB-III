import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useFetch } from '../lib/useFetch'
import { formatoFecha } from '../lib/format'
import Field from '../components/Field'
import EtiquetaStock from '../components/EtiquetaStock'
import { Cargando, ErrorCarga, ErroresServidor, Vacio } from '../components/Feedback'
import { useToast } from '../components/Toast'
import { validarMovimiento } from '../lib/validators'

export default function Movimientos() {
  const avisar = useToast()
  const [params] = useSearchParams()
  const [productoId, setProductoId] = useState(params.get('producto') ?? '')
  const [tipo, setTipo] = useState('entrada')
  const [cantidad, setCantidad] = useState('')
  const [motivo, setMotivo] = useState('')
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [intentado, setIntentado] = useState(false)

  const productos = useFetch(() => api.productos.listar({ limite: 100 }), [])
  const historial = useFetch(
    () => (productoId ? api.inventario.movimientos(productoId) : Promise.resolve([])),
    [productoId]
  )

  const lista = productos.data?.datos ?? []
  const seleccionado = lista.find((p) => String(p.id) === String(productoId))

  useEffect(() => {
    if (intentado) setErrores(validarMovimiento({ productoId, tipo, cantidad, motivo }, seleccionado?.stock))
  }, [productoId, tipo, cantidad, motivo, seleccionado?.stock, intentado])

  async function enviar(evento) {
    evento.preventDefault()
    setErrorServidor(null)

    setIntentado(true)
    const encontrados = validarMovimiento({ productoId, tipo, cantidad, motivo }, seleccionado?.stock)
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return

    setGuardando(true)
    try {
      const respuesta = await api.inventario.registrarMovimiento({
        producto_id: Number(productoId),
        tipo,
        cantidad: Number(cantidad),
        motivo: motivo.trim() || null
      })
      avisar(`${tipo === 'entrada' ? 'Entrada' : 'Salida'} registrada. Stock actual: ${respuesta.stock_resultante}.`)
      setCantidad('')
      setMotivo('')
      productos.reload()
      historial.reload()
    } catch (error) {
      setErrorServidor(error)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Movimientos de stock</h1>
          <p>Registra lo que entra y lo que sale del almacén. El stock del producto se actualiza solo.</p>
        </div>
      </div>

      <div className="dos-columnas">
        <section className="panel" aria-labelledby="titulo-registrar">
          <h2 id="titulo-registrar">Registrar movimiento</h2>

          <form onSubmit={enviar} noValidate className="pila">
            <ErroresServidor error={errorServidor} />

            <Field label="Producto" error={errores.productoId}>
              <select
                value={productoId}
                onChange={(e) => setProductoId(e.target.value)}
              >
                <option value="">Elige un producto</option>
                {lista.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.codigo} · {p.nombre}
                    {p.talla ? ` · ${p.talla}` : ''}
                  </option>
                ))}
              </select>
            </Field>

            {seleccionado && (
              <p className="stock-actual">
                Stock actual <EtiquetaStock stock={seleccionado.stock} minimo={seleccionado.stock_minimo} />
              </p>
            )}

            <fieldset className="opciones">
              <legend>Tipo de movimiento</legend>
              <label className="opcion">
                <input type="radio" name="tipo" value="entrada" checked={tipo === 'entrada'} onChange={() => setTipo('entrada')} />
                Entrada
              </label>
              <label className="opcion">
                <input type="radio" name="tipo" value="salida" checked={tipo === 'salida'} onChange={() => setTipo('salida')} />
                Salida
              </label>
            </fieldset>

            <Field label="Cantidad" error={errores.cantidad}>
              <input value={cantidad} onChange={(e) => setCantidad(e.target.value)} inputMode="numeric" />
            </Field>

            <Field label="Motivo (opcional)" error={errores.motivo} hint="Ejemplo: ajuste por conteo, devolución, merma.">
              <input value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={200} />
            </Field>

            <div className="acciones-form">
              <button type="submit" className="btn btn--primario" disabled={guardando}>
                {guardando ? 'Registrando…' : `Registrar ${tipo}`}
              </button>
            </div>
          </form>
        </section>

        <section className="panel" aria-labelledby="titulo-historial">
          <h2 id="titulo-historial">Historial del producto</h2>

          {!productoId && <p className="secundario">Elige un producto para ver sus movimientos.</p>}
          {productoId && historial.loading && !historial.data && <Cargando />}
          {productoId && historial.error && <ErrorCarga error={historial.error} onReintentar={historial.reload} />}
          {productoId && historial.data && historial.data.length === 0 && (
            <Vacio titulo="Este producto todavía no tiene movimientos." />
          )}

          {historial.data?.length > 0 && (
            <div className="tabla-caja tabla-caja--interna">
              <table className="tabla">
                <thead>
                  <tr>
                    <th scope="col">Fecha</th>
                    <th scope="col">Tipo</th>
                    <th scope="col">Cantidad</th>
                    <th scope="col">Motivo</th>
                  </tr>
                </thead>
                <tbody>
                  {historial.data.map((m) => (
                    <tr key={m.id}>
                      <td data-label="Fecha">{formatoFecha(m.creado_en)}</td>
                      <td data-label="Tipo">
                        <span className={`insignia insignia--${m.tipo}`}>{m.tipo === 'entrada' ? 'Entrada' : 'Salida'}</span>
                      </td>
                      <td data-label="Cantidad">
                        {m.tipo === 'entrada' ? '+' : '−'}
                        {m.cantidad}
                      </td>
                      <td data-label="Motivo">{m.motivo || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
