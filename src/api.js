// cliente unico para hablar con el backend del integrante 2
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

function leerToken() {
  // cuando el integrante 3 termine el login, guardara aqui el jwt
  try {
    return localStorage.getItem('token')
  } catch {
    return null
  }
}

function aQuery(params = {}) {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([clave, valor]) => {
    if (valor !== '' && valor !== undefined && valor !== null) q.set(clave, valor)
  })
  const texto = q.toString()
  return texto ? `?${texto}` : ''
}

async function pedir(ruta, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const token = leerToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let respuesta
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    })
  } catch {
    throw new Error(`No se pudo conectar con el servidor (${BASE}). Revisa que el backend esté encendido.`)
  }

  const datos = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    const error = new Error(datos?.mensaje || 'Ocurrió un error en el servidor.')
    error.status = respuesta.status
    error.errores = datos?.errores || []
    throw error
  }
  return datos
}

export const api = {
  productos: {
    listar: (params) => pedir(`/productos${aQuery(params)}`),
    crear: (datos) => pedir('/productos', { method: 'POST', body: datos }),
    actualizar: (id, datos) => pedir(`/productos/${id}`, { method: 'PUT', body: datos }),
    eliminar: (id) => pedir(`/productos/${id}`, { method: 'DELETE' })
  },
  inventario: {
    registrarMovimiento: (datos) => pedir('/inventario/movimientos', { method: 'POST', body: datos }),
    movimientos: (productoId) => pedir(`/inventario/movimientos/${productoId}`),
    alertas: () => pedir('/inventario/alertas')
  },
  proveedores: {
    listar: () => pedir('/proveedores'),
    crear: (datos) => pedir('/proveedores', { method: 'POST', body: datos }),
    actualizar: (id, datos) => pedir(`/proveedores/${id}`, { method: 'PUT', body: datos }),
    eliminar: (id) => pedir(`/proveedores/${id}`, { method: 'DELETE' })
  },
  ordenes: {
    listar: () => pedir('/proveedores/ordenes-compra/todas'),
    obtener: (id) => pedir(`/proveedores/ordenes-compra/${id}`),
    crear: (datos) => pedir('/proveedores/ordenes-compra', { method: 'POST', body: datos }),
    recibir: (id) => pedir(`/proveedores/ordenes-compra/${id}/recibir`, { method: 'PATCH' })
  }
}
