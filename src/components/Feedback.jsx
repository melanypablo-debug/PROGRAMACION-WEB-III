// mensajes de estado reutilizables: cargando, error, vacío y errores del servidor en formularios

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <p className="estado" role="status">
      {texto}
    </p>
  )
}

export function ErrorCarga({ error, onReintentar }) {
  return (
    <div className="estado estado--error" role="alert">
      <p>{error?.message || 'No se pudo cargar la información.'}</p>
      {onReintentar && (
        <button type="button" className="btn btn--secundario btn--chico" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  )
}

export function Vacio({ titulo, children }) {
  return (
    <div className="estado estado--vacio">
      <p className="estado__titulo">{titulo}</p>
      {children && <div>{children}</div>}
    </div>
  )
}

// errores que devuelve el backend: { mensaje } o { errores: [{ msg, path }] }
export function ErroresServidor({ error }) {
  if (!error) return null
  const lista = error.errores?.length ? error.errores.map((e) => e.msg) : [error.message]
  return (
    <div className="aviso aviso--error" role="alert">
      <strong>No se pudo guardar</strong>
      <ul>
        {lista.map((texto, i) => (
          <li key={i}>{texto}</li>
        ))}
      </ul>
    </div>
  )
}
