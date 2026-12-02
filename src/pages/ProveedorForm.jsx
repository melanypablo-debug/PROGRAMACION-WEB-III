import { useEffect, useState } from 'react'
import { api } from '../api'
import Field from '../components/Field'
import { ErroresServidor } from '../components/Feedback'
import { validarProveedor } from '../lib/validators'

export default function ProveedorForm({ proveedor, onGuardado, onCancelar }) {
  const edicion = Boolean(proveedor)
  const [valores, setValores] = useState({
    nombre: proveedor?.nombre ?? '',
    nit: proveedor?.nit ?? '',
    marca: proveedor?.marca ?? '',
    telefono: proveedor?.telefono ?? '',
    email: proveedor?.email ?? '',
    direccion: proveedor?.direccion ?? ''
  })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [intentado, setIntentado] = useState(false)

  useEffect(() => {
    if (intentado) setErrores(validarProveedor(valores))
  }, [valores, intentado])

  const cambiar = (campo) => (evento) => setValores((v) => ({ ...v, [campo]: evento.target.value }))

  async function enviar(evento) {
    evento.preventDefault()
    setErrorServidor(null)

    setIntentado(true)
    const encontrados = validarProveedor(valores)
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return

    const datos = {
      nombre: valores.nombre.trim(),
      nit: valores.nit.trim() || null,
      marca: valores.marca.trim() || null,
      telefono: valores.telefono.replace(/[\s-]/g, '') || null,
      email: valores.email.trim() || null,
      direccion: valores.direccion.trim() || null
    }

    setGuardando(true)
    try {
      if (edicion) {
        await api.proveedores.actualizar(proveedor.id, datos)
        onGuardado('Proveedor actualizado.')
      } else {
        await api.proveedores.crear(datos)
        onGuardado('Proveedor creado.')
      }
    } catch (error) {
      setErrorServidor(error)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <ErroresServidor error={errorServidor} />

      <div className="rejilla">
        <Field label="Nombre o razón social" error={errores.nombre} ancho>
          <input value={valores.nombre} onChange={cambiar('nombre')} maxLength={120} autoFocus />
        </Field>
        <Field label="NIT (opcional)" error={errores.nit}>
          <input value={valores.nit} onChange={cambiar('nit')} maxLength={30} />
        </Field>
        <Field label="Marca que provee (opcional)" error={errores.marca} hint="Ejemplo: Adidas, Dotación Andina.">
          <input value={valores.marca} onChange={cambiar('marca')} maxLength={80} />
        </Field>
        <Field label="Teléfono (opcional)" error={errores.telefono} hint="Solo dígitos, ejemplo: 71234567.">
          <input value={valores.telefono} onChange={cambiar('telefono')} inputMode="tel" />
        </Field>
        <Field label="Correo (opcional)" error={errores.email}>
          <input type="email" value={valores.email} onChange={cambiar('email')} />
        </Field>
        <Field label="Dirección (opcional)" error={errores.direccion} ancho>
          <input value={valores.direccion} onChange={cambiar('direccion')} maxLength={200} />
        </Field>
      </div>

      <div className="acciones-form">
        <button type="button" className="btn btn--secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primario" disabled={guardando}>
          {guardando ? 'Guardando…' : edicion ? 'Guardar cambios' : 'Crear proveedor'}
        </button>
      </div>
    </form>
  )
}
