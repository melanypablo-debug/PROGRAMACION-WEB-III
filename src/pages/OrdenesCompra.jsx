import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useFetch } from '../lib/useFetch'
import { formatoFecha, formatoMoneda } from '../lib/format'
import { aNumero, validarOrden } from '../lib/validators'
import Field from '../components/Field'
import Modal from '../components/Modal'
import { Cargando, ErrorCarga, ErroresServidor, Vacio } from '../components/Feedback'
import { useToast } from '../components/Toast'

const ESTADOS = { pendiente: 'Pendiente', recibida: 'Recibida', cancelada: 'Cancelada' }

export default function OrdenesCompra() {
  const avisar = useToast()
  const [params, setParams] = useSearchParams()
  const ordenes = useFetch(() => api.ordenes.listar(), [])
  const [nueva, setNueva] = useState(null) // null | { productoId }
  const [detalleId, setDetalleId] = useState(null)
  const [paraRecibir, setParaRecibir] = useState(null)
  const [recibiendo, setRecibiendo] = useState(false)

  // viene desde Alertas de stock: abre el formulario con el producto elegido
  useEffect(() => {
    if (params.get('nueva')) {
      setNueva({ productoId: params.get('producto') ?? '' })
      setParams({}, { replace: true })
    }
  }, [params, setParams])

  async function confirmarRecepcion() {
    setRecibiendo(true)
    try {
      await api.ordenes.recibir(paraRecibir.id)
      avisar(`Orden #${paraRecibir.id} recibida. El stock ya se actualizó.`)
      setParaRecibir(null)
      ordenes.reload()
    } catch (e) {
      avisar(e.message, 'error')
    } finally {
      setRecibiendo(false)
    }
  }

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Órdenes de compra</h1>
          <p>Pedidos a tus proveedores. Al marcar una orden como recibida, el stock de sus productos sube automáticamente.</p>
        </div>
        <button type="button" className="btn btn--primario" onClick={() => setNueva({ productoId: '' })}>
          Nueva orden
        </button>
      </div>

      {ordenes.loading && !ordenes.data && <Cargando texto="Cargando órdenes…" />}
      {ordenes.error && <ErrorCarga error={ordenes.error} onReintentar={ordenes.reload} />}

      {ordenes.data && ordenes.data.length === 0 && (
        <Vacio titulo="Todavía no hay órdenes de compra.">
          <p>Crea una con el botón «Nueva orden».</p>
        </Vacio>
      )}

      {ordenes.data?.length > 0 && (
        <div className="tabla-caja">
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Orden</th>
                <th scope="col">Proveedor</th>
                <th scope="col">Fecha</th>
                <th scope="col">Estado</th>
                <th scope="col">Total</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ordenes.data.map((o) => (
                <tr key={o.id}>
                  <td data-label="Orden">#{o.id}</td>
                  <td data-label="Proveedor">{o.proveedor_nombre}</td>
                  <td data-label="Fecha">{formatoFecha(o.fecha_orden)}</td>
                  <td data-label="Estado">
                    <span className={`insignia insignia--${o.estado}`}>{ESTADOS[o.estado] ?? o.estado}</span>
                  </td>
                  <td data-label="Total">{formatoMoneda(o.total)}</td>
                  <td data-label="Acciones">
                    <div className="acciones">
                      <button type="button" className="btn btn--secundario btn--chico" onClick={() => setDetalleId(o.id)}>
                        Ver detalle
                      </button>
                      {o.estado === 'pendiente' && (
                        <button type="button" className="btn btn--primario btn--chico" onClick={() => setParaRecibir(o)}>
                          Marcar como recibida
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {nueva && (
        <Modal titulo="Nueva orden de compra" onClose={() => setNueva(null)} ancho>
          <NuevaOrden
            productoInicial={nueva.productoId}
            onCreada={(orden) => {
              setNueva(null)
              avisar(`Orden #${orden.id} creada.`)
              ordenes.reload()
            }}
            onCancelar={() => setNueva(null)}
          />
        </Modal>
      )}

      {detalleId && (
        <Modal titulo={`Orden #${detalleId}`} onClose={() => setDetalleId(null)} ancho>
          <DetalleOrden id={detalleId} />
        </Modal>
      )}

      {paraRecibir && (
        <Modal titulo="Marcar orden como recibida" onClose={() => setParaRecibir(null)}>
          <p>
            Se sumarán al stock los productos de la orden #{paraRecibir.id} de {paraRecibir.proveedor_nombre} y quedarán
            registrados como entradas. Esta acción no se puede deshacer.
          </p>
          <div className="acciones-form">
            <button type="button" className="btn btn--secundario" onClick={() => setParaRecibir(null)}>
              Cancelar
            </button>
            <button type="button" className="btn btn--primario" onClick={confirmarRecepcion} disabled={recibiendo}>
              {recibiendo ? 'Actualizando stock…' : 'Marcar como recibida'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

function DetalleOrden({ id }) {
  const { data, loading, error, reload } = useFetch(() => api.ordenes.obtener(id), [id])

  if (loading && !data) return <Cargando />
  if (error) return <ErrorCarga error={error} onReintentar={reload} />

  return (
    <>
      <p className="resumen-orden">
        <span className={`insignia insignia--${data.estado}`}>{ESTADOS[data.estado] ?? data.estado}</span>
        <span>Creada el {formatoFecha(data.fecha_orden)}</span>
        {data.fecha_recepcion && <span>Recibida el {formatoFecha(data.fecha_recepcion)}</span>}
      </p>
      <div className="tabla-caja tabla-caja--interna">
        <table className="tabla">
          <thead>
            <tr>
              <th scope="col">Producto</th>
              <th scope="col">Cantidad</th>
              <th scope="col">Precio unitario</th>
              <th scope="col">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {data.detalle.map((d) => (
              <tr key={d.id}>
                <td data-label="Producto">{d.producto_nombre}</td>
                <td data-label="Cantidad">{d.cantidad}</td>
                <td data-label="Precio unitario">{formatoMoneda(d.precio_unitario)}</td>
                <td data-label="Subtotal">{formatoMoneda(d.cantidad * d.precio_unitario)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="total-orden">Total: {formatoMoneda(data.total)}</p>
    </>
  )
}

const lineaVacia = (productoId = '') => ({ productoId, cantidad: '1', precio: '' })

function NuevaOrden({ productoInicial, onCreada, onCancelar }) {
  const proveedores = useFetch(() => api.proveedores.listar(), [])
  const productos = useFetch(() => api.productos.listar({ limite: 100 }), [])
  const [proveedorId, setProveedorId] = useState('')
  const [lineas, setLineas] = useState([lineaVacia(productoInicial)])
  const [errores, setErrores] = useState(null)
  const [errorServidor, setErrorServidor] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [intentado, setIntentado] = useState(false)

  useEffect(() => {
    if (intentado) setErrores(validarOrden({ proveedorId, lineas }))
  }, [proveedorId, lineas, intentado])

  const listaProductos = productos.data?.datos ?? []
  const listaProveedores = proveedores.data ?? []

  const cambiarLinea = (indice, campo, valor) =>
    setLineas((actuales) => actuales.map((l, i) => (i === indice ? { ...l, [campo]: valor } : l)))

  const total = lineas.reduce((suma, l) => {
    const cantidad = Number(l.cantidad)
    const precio = aNumero(l.precio)
    return suma + (Number.isFinite(cantidad) && Number.isFinite(precio) ? cantidad * precio : 0)
  }, 0)

  async function enviar(evento) {
    evento.preventDefault()
    setErrorServidor(null)

    setIntentado(true)
    const encontrados = validarOrden({ proveedorId, lineas })
    setErrores(encontrados)
    if (encontrados) return

    setGuardando(true)
    try {
      const orden = await api.ordenes.crear({
        proveedor_id: Number(proveedorId),
        detalle: lineas.map((l) => ({
          producto_id: Number(l.productoId),
          cantidad: Number(l.cantidad),
          precio_unitario: aNumero(l.precio)
        }))
      })
      onCreada(orden)
    } catch (error) {
      setErrorServidor(error)
    } finally {
      setGuardando(false)
    }
  }

  if ((proveedores.loading && !proveedores.data) || (productos.loading && !productos.data)) return <Cargando />
  if (proveedores.error) return <ErrorCarga error={proveedores.error} onReintentar={proveedores.reload} />
  if (productos.error) return <ErrorCarga error={productos.error} onReintentar={productos.reload} />

  if (listaProveedores.length === 0) {
    return (
      <Vacio titulo="Primero registra un proveedor.">
        <p>Para crear una orden necesitas al menos un proveedor en la sección Proveedores.</p>
      </Vacio>
    )
  }

  return (
    <form onSubmit={enviar} noValidate className="pila">
      <ErroresServidor error={errorServidor} />

      <Field label="Proveedor" error={errores?.proveedor}>
        <select value={proveedorId} onChange={(e) => setProveedorId(e.target.value)} autoFocus>
          <option value="">Elige un proveedor</option>
          {listaProveedores.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
              {p.marca ? ` (${p.marca})` : ''}
            </option>
          ))}
        </select>
      </Field>

      <fieldset className="lineas">
        <legend>Productos a pedir</legend>

        {lineas.map((linea, i) => (
          <div className="linea" key={i}>
            <Field label="Producto" error={errores?.lineas[i]?.producto}>
              <select value={linea.productoId} onChange={(e) => cambiarLinea(i, 'productoId', e.target.value)}>
                <option value="">Elige un producto</option>
                {listaProductos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.codigo} · {p.nombre}
                    {p.talla ? ` · ${p.talla}` : ''}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Cantidad" error={errores?.lineas[i]?.cantidad}>
              <input value={linea.cantidad} onChange={(e) => cambiarLinea(i, 'cantidad', e.target.value)} inputMode="numeric" />
            </Field>
            <Field label="Costo unitario (Bs)" error={errores?.lineas[i]?.precio}>
              <input value={linea.precio} onChange={(e) => cambiarLinea(i, 'precio', e.target.value)} inputMode="decimal" placeholder="0.00" />
            </Field>
            <button
              type="button"
              className="btn btn--peligro btn--chico linea__quitar"
              onClick={() => setLineas((actuales) => actuales.filter((_, j) => j !== i))}
              disabled={lineas.length === 1}
            >
              Quitar
            </button>
          </div>
        ))}

        {errores?.general && <p className="campo__error">{errores.general}</p>}

        <button type="button" className="btn btn--secundario btn--chico" onClick={() => setLineas((a) => [...a, lineaVacia()])}>
          Agregar otro producto
        </button>
      </fieldset>

      <p className="total-orden">Total: {formatoMoneda(total)}</p>

      <div className="acciones-form">
        <button type="button" className="btn btn--secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primario" disabled={guardando}>
          {guardando ? 'Creando…' : 'Crear orden'}
        </button>
      </div>
    </form>
  )
}
