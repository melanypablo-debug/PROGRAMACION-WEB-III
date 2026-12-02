import { useEffect, useId, useRef } from 'react'

// ventana modal usando <dialog>: el navegador maneja el foco y la tecla Esc
export default function Modal({ titulo, onClose, ancho = false, children }) {
  const ref = useRef(null)
  const tituloId = useId()

  useEffect(() => {
    const dialogo = ref.current
    if (dialogo && !dialogo.open) dialogo.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className={`dialogo${ancho ? ' dialogo--ancho' : ''}`}
      aria-labelledby={tituloId}
      onCancel={(evento) => {
        evento.preventDefault()
        onClose()
      }}
      onMouseDown={(evento) => {
        if (evento.target === ref.current) onClose()
      }}
    >
      <div className="dialogo__cab">
        <h2 id={tituloId}>{titulo}</h2>
        <button type="button" className="btn btn--secundario btn--chico" onClick={onClose}>
          Cerrar
        </button>
      </div>
      <div className="dialogo__cuerpo">{children}</div>
    </dialog>
  )
}
