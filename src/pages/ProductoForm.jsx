import { useEffect, useState } from 'react'
import { api } from '../api'
import Field from '../components/Field'
import { ErroresServidor } from '../components/Feedback'
import { aNumero, validarProducto } from '../lib/validators'

export const CATEGORIAS = ['Fútbol', 'Gimnasio', 'Running', 'Overoles', 'Chalecos', 'Botas', 'Uniformes']
const TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '38', '39', '40', '41', '42', '43', '44']

export default function ProductoForm({ producto, onGuardado, onCancelar }) {
  const edicion = Boolean(producto)
  const [valores, setValores] = useState({
    codigo: producto?.codigo ?? '',
    nombre: producto?.nombre ?? '',
    descripcion: producto?.descripcion ?? '',
    categoria: producto?.categoria ?? '',
    tipo: producto?.tipo ?? 'deportiva',
    talla: producto?.talla ?? '',
    color: producto?.color ?? '',
    precio: producto ? String(producto.precio) : '',
    stock: producto ? String(producto.stock) : '0',
    stock_minimo: producto ? String(producto.stock_minimo) : '5'
  })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [intentado, setIntentado] = useState(false)

  // después del primer intento de guardar, los errores se actualizan mientras se corrige
  useEffect(() => {
    if (intentado) setErrores(validarProducto(valores, { edicion }))
  }, [valores, intentado, edicion])

  const cambiar = (campo) => (evento) => setValores((v) => ({ ...v, [campo]: evento.target.value }))

  async function enviar(evento) {
    evento.preventDefault()
    setErrorServidor(null)

    setIntentado(true)
    const encontrados = validarProducto(valores, { edicion })
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return

    const comunes = {
      nombre: valores.nombre.trim(),
      descripcion: valores.descripcion.trim() || null,
      categoria: valores.categoria.trim(),
      tipo: valores.tipo,
      talla: valores.talla.trim() || null,
      color: valores.color.trim() || null,
      precio: aNumero(valores.precio),
      stock_minimo: Number(valores.stock_minimo)
    }

    setGuardando(true)
    try {
      if (edicion) {
        const actualizado = await api.productos.actualizar(producto.id, comunes)
        onGuardado(actualizado, 'Producto actualizado.')
      } else {
        const creado = await api.productos.crear({
          ...comunes,
          codigo: valores.codigo.trim(),
          stock: Number(valores.stock)
        })
        onGuardado(creado, 'Producto creado.')
      }
    } catch (error) {
      if (error.status === 409) setErrores({ codigo: error.message })
      else setErrorServidor(error)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <ErroresServidor error={errorServidor} />

      <div className="rejilla">
        <Field label="Código" error={errores.codigo} hint={edicion ? 'El código no se puede cambiar.' : 'Ejemplo: CAM-FUT-001'}>
          <input value={valores.codigo} onChange={cambiar('codigo')} maxLength={30} disabled={edicion} autoFocus={!edicion} />
        </Field>

        <Field label="Tipo de ropa" error={errores.tipo}>
          <select value={valores.tipo} onChange={cambiar('tipo')}>
            <option value="deportiva">Deportiva</option>
            <option value="trabajo">De trabajo</option>
          </select>
        </Field>

        <Field label="Nombre" error={errores.nombre} ancho>
          <input value={valores.nombre} onChange={cambiar('nombre')} maxLength={120} autoFocus={edicion} />
        </Field>

        <Field label="Categoría" error={errores.categoria}>
          <input value={valores.categoria} onChange={cambiar('categoria')} list="lista-categorias" />
        </Field>
        <datalist id="lista-categorias">
          {CATEGORIAS.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>

        <Field label="Precio de venta (Bs)" error={errores.precio}>
          <input value={valores.precio} onChange={cambiar('precio')} inputMode="decimal" placeholder="0.00" />
        </Field>

        <Field label="Talla" error={errores.talla}>
          <input value={valores.talla} onChange={cambiar('talla')} list="lista-tallas" maxLength={10} />
        </Field>
        <datalist id="lista-tallas">
          {TALLAS.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>

        <Field label="Color" error={errores.color}>
          <input value={valores.color} onChange={cambiar('color')} maxLength={40} />
        </Field>

        <Field
          label="Stock inicial"
          error={errores.stock}
          hint={edicion ? 'El stock cambia desde Movimientos de stock.' : undefined}
        >
          <input value={valores.stock} onChange={cambiar('stock')} inputMode="numeric" disabled={edicion} />
        </Field>

        <Field label="Stock mínimo" error={errores.stock_minimo} hint="Debajo de este número se activa la alerta.">
          <input value={valores.stock_minimo} onChange={cambiar('stock_minimo')} inputMode="numeric" />
        </Field>

        <Field label="Descripción (opcional)" ancho>
          <textarea value={valores.descripcion} onChange={cambiar('descripcion')} rows={3} />
        </Field>
      </div>

      <div className="acciones-form">
        <button type="button" className="btn btn--secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primario" disabled={guardando}>
          {guardando ? 'Guardando…' : edicion ? 'Guardar cambios' : 'Crear producto'}
        </button>
      </div>
    </form>
  )
}
