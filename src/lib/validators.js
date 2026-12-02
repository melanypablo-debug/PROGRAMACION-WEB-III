// validaciones del lado del cliente. repiten las reglas del backend (express-validator)
// para avisar al usuario antes de enviar; el backend sigue siendo la validación final.

const esEntero = (valor) => /^\d+$/.test(String(valor).trim())
const esDecimal = (valor) => /^\d+([.,]\d{1,2})?$/.test(String(valor).trim())

export const aNumero = (valor) => Number(String(valor).trim().replace(',', '.'))

function validarPrecio(valor, mensajeVacio) {
  if (String(valor).trim() === '') return mensajeVacio
  if (!esDecimal(valor)) return 'Usa solo números, con hasta 2 decimales (ejemplo: 85.50).'
  const numero = aNumero(valor)
  if (numero <= 0) return 'El valor debe ser mayor a 0.'
  if (numero >= 100000000) return 'El valor es demasiado grande.'
  return null
}

export function validarProducto(v, { edicion = false } = {}) {
  const e = {}
  const codigo = v.codigo.trim()
  const nombre = v.nombre.trim()

  if (!edicion) {
    if (!codigo) e.codigo = 'Escribe el código del producto.'
    else if (codigo.length > 30) e.codigo = 'El código no puede pasar de 30 caracteres.'
  }

  if (!nombre) e.nombre = 'Escribe el nombre del producto.'
  else if (nombre.length < 3 || nombre.length > 120) e.nombre = 'El nombre debe tener entre 3 y 120 caracteres.'

  if (!v.categoria.trim()) e.categoria = 'Indica la categoría (ejemplo: Running, Botas).'
  if (!['deportiva', 'trabajo'].includes(v.tipo)) e.tipo = 'Elige si es ropa deportiva o de trabajo.'
  if (v.talla.trim().length > 10) e.talla = 'La talla no puede pasar de 10 caracteres.'
  if (v.color.trim().length > 40) e.color = 'El color no puede pasar de 40 caracteres.'

  const errorPrecio = validarPrecio(v.precio, 'Escribe el precio.')
  if (errorPrecio) e.precio = errorPrecio

  if (!edicion) {
    if (String(v.stock).trim() === '' || !esEntero(v.stock)) e.stock = 'Escribe un número entero, 0 o mayor.'
  }
  if (String(v.stock_minimo).trim() === '' || !esEntero(v.stock_minimo)) {
    e.stock_minimo = 'Escribe un número entero, 0 o mayor.'
  }

  return e
}

export function validarProveedor(v) {
  const e = {}
  const nombre = v.nombre.trim()
  const telefono = v.telefono.replace(/[\s-]/g, '')

  if (!nombre) e.nombre = 'Escribe el nombre del proveedor.'
  else if (nombre.length < 3 || nombre.length > 120) e.nombre = 'El nombre debe tener entre 3 y 120 caracteres.'

  if (v.nit.trim().length > 30) e.nit = 'El NIT no puede pasar de 30 caracteres.'
  if (v.marca.trim().length > 80) e.marca = 'La marca no puede pasar de 80 caracteres.'
  if (telefono && !/^\+?\d{8,15}$/.test(telefono)) e.telefono = 'Escribe de 8 a 15 dígitos (ejemplo: 71234567).'
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'El correo no es válido.'
  if (v.direccion.trim().length > 200) e.direccion = 'La dirección no puede pasar de 200 caracteres.'

  return e
}

export function validarMovimiento(v, stockActual) {
  const e = {}
  if (!v.productoId) e.productoId = 'Elige un producto.'

  if (String(v.cantidad).trim() === '' || !esEntero(v.cantidad) || Number(v.cantidad) < 1) {
    e.cantidad = 'Escribe un número entero mayor a 0.'
  } else if (v.tipo === 'salida' && stockActual !== undefined && Number(v.cantidad) > stockActual) {
    e.cantidad = `Solo hay ${stockActual} unidades en stock.`
  }

  if (v.motivo.trim().length > 200) e.motivo = 'El motivo no puede pasar de 200 caracteres.'
  return e
}

export function validarOrden({ proveedorId, lineas }) {
  const e = { lineas: lineas.map(() => ({})) }
  let hayErrores = false

  if (!proveedorId) {
    e.proveedor = 'Elige un proveedor.'
    hayErrores = true
  }
  if (lineas.length === 0) {
    e.general = 'Agrega al menos un producto a la orden.'
    hayErrores = true
  }

  const vistos = new Set()
  lineas.forEach((linea, i) => {
    if (!linea.productoId) e.lineas[i].producto = 'Elige un producto.'
    else if (vistos.has(linea.productoId)) e.lineas[i].producto = 'Este producto ya está en la orden.'
    vistos.add(linea.productoId)

    if (!esEntero(linea.cantidad) || Number(linea.cantidad) < 1) e.lineas[i].cantidad = 'Entero mayor a 0.'
    const errorPrecio = validarPrecio(linea.precio, 'Escribe el precio.')
    if (errorPrecio) e.lineas[i].precio = errorPrecio

    if (Object.keys(e.lineas[i]).length) hayErrores = true
  })

  return hayErrores ? e : null
}
