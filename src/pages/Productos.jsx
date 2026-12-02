import { useEffect, useState } from 'react'
import { api } from '../api'
import { useFetch } from '../lib/useFetch'
import { formatoMoneda } from '../lib/format'
import Modal from '../components/Modal'
import Paginacion from '../components/Paginacion'
import EtiquetaStock from '../components/EtiquetaStock'
import { Cargando, ErrorCarga, Vacio } from '../components/Feedback'
import { useToast } from '../components/Toast'
import ProductoForm, { CATEGORIAS } from './ProductoForm'

const LIMITE = 10

export default function Productos() {
  const avisar = useToast()
  const [tipo, setTipo] = useState('')
  const [categoriaTexto, setCategoriaTexto] = useState('')
  const [categoria, setCategoria] = useState('')
  const [pagina, setPagina] = useState(1)
  const [formulario, setFormulario] = useState(null) // null | 'nuevo' | producto
  const [paraBaja, setParaBaja] = useState(null)
  const [dandoBaja, setDandoBaja] = useState(false)

  // espera un momento antes de filtrar por categoría para no pedir en cada letra
  useEffect(() => {
    const espera = setTimeout(() => {
      setCategoria(categoriaTexto.trim())
      setPagina(1)
    }, 400)
    return () => clearTimeout(espera)
  }, [categoriaTexto])

  const { data, loading, error, reload } = useFetch(
    () => api.productos.listar({ tipo, categoria, pagina, limite: LIMITE }),
    [tipo, categoria, pagina]
  )

  const productos = data?.datos ?? []
  const hayFiltros = Boolean(tipo || categoria)

  async function confirmarBaja() {
    setDandoBaja(true)
    try {
      await api.productos.eliminar(paraBaja.id)
      avisar('Producto dado de baja.')
      setParaBaja(null)
      if (productos.length === 1 && pagina > 1) setPagina(pagina - 1)
      else reload()
    } catch (e) {
      avisar(e.message, 'error')
    } finally {
      setDandoBaja(false)
    }
  }

  function alGuardar(_producto, mensaje) {
    setFormulario(null)
    avisar(mensaje)
    reload()
  }

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Productos</h1>
          <p>Catálogo de ropa deportiva y de trabajo con su talla, color, precio y stock.</p>
        </div>
        <button type="button" className="btn btn--primario" onClick={() => setFormulario('nuevo')}>
          Nuevo producto
        </button>
      </div>

      <div className="filtros">
        <div className="campo">
          <label htmlFor="filtro-tipo">Tipo de ropa</label>
          <select
            id="filtro-tipo"
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value)
              setPagina(1)
            }}
          >
            <option value="">Todas</option>
            <option value="deportiva">Deportiva</option>
            <option value="trabajo">De trabajo</option>
          </select>
        </div>
        <div className="campo">
          <label htmlFor="filtro-categoria">Categoría</label>
          <input
            id="filtro-categoria"
            value={categoriaTexto}
            onChange={(e) => setCategoriaTexto(e.target.value)}
            list="filtro-categorias"
            placeholder="Escribe o elige una"
          />
          <datalist id="filtro-categorias">
            {CATEGORIAS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        {hayFiltros && (
          <button
            type="button"
            className="btn btn--secundario"
            onClick={() => {
              setTipo('')
              setCategoriaTexto('')
              setCategoria('')
              setPagina(1)
            }}
          >
            Quitar filtros
          </button>
        )}
      </div>

      {loading && !data && <Cargando texto="Cargando productos…" />}
      {error && <ErrorCarga error={error} onReintentar={reload} />}

      {data && productos.length === 0 && (
        <Vacio titulo={hayFiltros ? 'Ningún producto coincide con los filtros.' : 'Todavía no hay productos.'}>
          {!hayFiltros && <p>Crea el primero con el botón «Nuevo producto».</p>}
        </Vacio>
      )}

      {productos.length > 0 && (
        <div className="tabla-caja">
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Producto</th>
                <th scope="col">Categoría</th>
                <th scope="col">Tipo</th>
                <th scope="col">Precio</th>
                <th scope="col">Stock</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id}>
                  <td data-label="Código" className="nowrap">
                    {p.codigo}
                  </td>
                  <td data-label="Producto">
                    <div className="celda-doble">
                      <strong>{p.nombre}</strong>
                      <span className="secundario">{[p.talla && `Talla ${p.talla}`, p.color].filter(Boolean).join(' · ')}</span>
                    </div>
                  </td>
                  <td data-label="Categoría">{p.categoria}</td>
                  <td data-label="Tipo">
                    <span className={`insignia insignia--${p.tipo}`}>{p.tipo === 'deportiva' ? 'Deportiva' : 'De trabajo'}</span>
                  </td>
                  <td data-label="Precio">{formatoMoneda(p.precio)}</td>
                  <td data-label="Stock">
                    <EtiquetaStock stock={p.stock} minimo={p.stock_minimo} />
                  </td>
                  <td data-label="Acciones">
                    <div className="acciones">
                      <button type="button" className="btn btn--secundario btn--chico" onClick={() => setFormulario(p)}>
                        Editar
                      </button>
                      <button type="button" className="btn btn--peligro btn--chico" onClick={() => setParaBaja(p)}>
                        Dar de baja
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && <Paginacion pagina={pagina} limite={LIMITE} total={data.total} onCambiar={setPagina} />}

      {formulario && (
        <Modal titulo={formulario === 'nuevo' ? 'Nuevo producto' : 'Editar producto'} onClose={() => setFormulario(null)} ancho>
          <ProductoForm
            producto={formulario === 'nuevo' ? null : formulario}
            onGuardado={alGuardar}
            onCancelar={() => setFormulario(null)}
          />
        </Modal>
      )}

      {paraBaja && (
        <Modal titulo="Dar de baja el producto" onClose={() => setParaBaja(null)}>
          <p>
            «{paraBaja.nombre}» dejará de aparecer en el catálogo y en el inventario. Su historial de movimientos se conserva.
          </p>
          <div className="acciones-form">
            <button type="button" className="btn btn--secundario" onClick={() => setParaBaja(null)}>
              Cancelar
            </button>
            <button type="button" className="btn btn--peligro-solido" onClick={confirmarBaja} disabled={dandoBaja}>
              {dandoBaja ? 'Dando de baja…' : 'Dar de baja'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
