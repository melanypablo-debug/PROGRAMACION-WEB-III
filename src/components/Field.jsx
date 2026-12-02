import { cloneElement, useId } from 'react'

// campo de formulario: etiqueta + control + mensaje de error o ayuda.
// el hijo debe ser un único <input>, <select> o <textarea>
export default function Field({ label, error, hint, ancho = false, children }) {
  const id = useId()
  const ayudaId = `${id}-ayuda`
  const control = cloneElement(children, {
    id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error || hint ? ayudaId : undefined
  })

  return (
    <div className={`campo${ancho ? ' campo--ancho' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {control}
      {(error || hint) && (
        <p id={ayudaId} className={error ? 'campo__error' : 'campo__ayuda'}>
          {error || hint}
        </p>
      )}
    </div>
  )
}
