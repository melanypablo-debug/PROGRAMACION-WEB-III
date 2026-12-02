import { useState } from 'react'
import { api } from '../api'
import { useFetch } from '../lib/useFetch'
import Modal from '../components/Modal'
import { Cargando, ErrorCarga, Vacio } from '../components/Feedback'
import { useToast } from '../components/Toast'
import ProveedorForm from './ProveedorForm'

export default function Proveedores() {
  const avisar = useToast()
  const { data, loading, error, reload } = useFetch(() => api.proveedores.listar(), [])
  const [formulario, setFormulario] = useState(null) // null | 'nuevo' | proveedor
  const [paraBaja, setParaBaja] = useState(null)
  const [dandoBaja, setDandoBaja] = useState(false)

  async function confirmarBaja() {
    setDandoBaja(true)
    try {
      await api.proveedores.eliminar(paraBaja.id)
      avisar('Proveedor dado de baja.')
      setParaBaja(null)
      reload()
    } catch (e) {
      avisar(e.message, 'error')
    } finally {
      setDandoBaja(false)
    }
  }

  function alGuardar(mensaje) {
    setFormulario(null)
    avisar(mensaje)
    reload()
  }

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Proveedores</h1>
          <p>Marcas deportivas y corporativas a las que les compras mercadería.</p>
        </div>
        <button type="button" className="btn btn--primario" onClick={() => setFormulario('nuevo')}>
          Nuevo proveedor
        </button>
      </div>

      {loading && !data && <Cargando texto="Cargando proveedores…" />}
      {error && <ErrorCarga error={error} onReintentar={reload} />}

      {data && data.length === 0 && (
        <Vacio titulo="Todavía no hay proveedores.">
          <p>Registra uno con el botón «Nuevo proveedor» para poder crear órdenes de compra.</p>
        </Vacio>
      )}

      {data?.length > 0 && (
        <div className="tabla-caja">
          <table className="tabla">
            <thead>
              <tr>
                <th scope="col">Proveedor</th>
                <th scope="col">NIT</th>
                <th scope="col">Marca</th>
                <th scope="col">Contacto</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id}>
                  <td data-label="Proveedor">
                    <div className="celda-doble">
                      <strong>{p.nombre}</strong>
                      <span className="secundario">{p.direccion}</span>
                    </div>
                  </td>
                  <td data-label="NIT">{p.nit || '-'}</td>
                  <td data-label="Marca">{p.marca || '-'}</td>
                  <td data-label="Contacto">
                    {p.telefono || p.email ? (
                      <div className="celda-doble">
                        {p.telefono && <span className="bloque">{p.telefono}</span>}
                        {p.email && <span className="bloque">{p.email}</span>}
                      </div>
                    ) : (
                      '-'
                    )}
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

      {formulario && (
        <Modal titulo={formulario === 'nuevo' ? 'Nuevo proveedor' : 'Editar proveedor'} onClose={() => setFormulario(null)} ancho>
          <ProveedorForm
            proveedor={formulario === 'nuevo' ? null : formulario}
            onGuardado={alGuardar}
            onCancelar={() => setFormulario(null)}
          />
        </Modal>
      )}

      {paraBaja && (
        <Modal titulo="Dar de baja el proveedor" onClose={() => setParaBaja(null)}>
          <p>«{paraBaja.nombre}» dejará de aparecer en la lista. Sus órdenes de compra anteriores se conservan.</p>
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
