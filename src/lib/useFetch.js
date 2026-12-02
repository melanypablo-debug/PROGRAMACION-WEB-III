import { useCallback, useEffect, useState } from 'react'

// pide datos al montar (y cuando cambian las dependencias).
// devuelve { data, loading, error, reload }
export function useFetch(funcion, dependencias = []) {
  const [estado, setEstado] = useState({ data: null, loading: true, error: null })

  const ejecutar = useCallback(() => {
    let vigente = true
    setEstado((previo) => ({ ...previo, loading: true, error: null }))
    funcion()
      .then((data) => vigente && setEstado({ data, loading: false, error: null }))
      .catch((error) => vigente && setEstado({ data: null, loading: false, error }))
    return () => {
      vigente = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencias)

  useEffect(() => ejecutar(), [ejecutar])

  return { ...estado, reload: ejecutar }
}
