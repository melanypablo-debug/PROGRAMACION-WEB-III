import { createContext, useCallback, useContext, useRef, useState } from 'react'

const ToastContext = createContext(() => {})

// uso: const avisar = useToast(); avisar('Producto guardado.') o avisar('Algo falló.', 'error')
export function useToast() {
  return useContext(ToastContext)
}

export function ToastProvider({ children }) {
  const [avisos, setAvisos] = useState([])
  const contador = useRef(0)

  const avisar = useCallback((texto, tipo = 'ok') => {
    contador.current += 1
    const id = contador.current
    setAvisos((lista) => [...lista, { id, texto, tipo }])
    setTimeout(() => setAvisos((lista) => lista.filter((a) => a.id !== id)), tipo === 'error' ? 8000 : 5000)
  }, [])

  return (
    <ToastContext.Provider value={avisar}>
      {children}
      <div className="avisos" role="status" aria-live="polite">
        {avisos.map((aviso) => (
          <p key={aviso.id} className={`toast toast--${aviso.tipo}`}>
            {aviso.texto}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
