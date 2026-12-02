export default function Paginacion({ pagina, limite, total, onCambiar }) {
  const paginas = Math.max(1, Math.ceil(total / limite))
  if (total <= limite) return null

  return (
    <nav className="paginacion" aria-label="Paginación">
      <button
        type="button"
        className="btn btn--secundario btn--chico"
        disabled={pagina <= 1}
        onClick={() => onCambiar(pagina - 1)}
      >
        Anterior
      </button>
      <span>
        Página {pagina} de {paginas} ({total} productos)
      </span>
      <button
        type="button"
        className="btn btn--secundario btn--chico"
        disabled={pagina >= paginas}
        onClick={() => onCambiar(pagina + 1)}
      >
        Siguiente
      </button>
    </nav>
  )
}
