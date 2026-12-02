const moneda = new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' })
const fechaHora = new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short' })

export function formatoMoneda(valor) {
  return moneda.format(Number(valor) || 0)
}

export function formatoFecha(valor) {
  if (!valor) return '-'
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime()) ? '-' : fechaHora.format(fecha)
}
