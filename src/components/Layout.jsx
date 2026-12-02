import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const opciones = [
  { ruta: '/', texto: 'Resumen', fin: true },
  { ruta: '/productos', texto: 'Productos' },
  { ruta: '/movimientos', texto: 'Movimientos de stock' },
  { ruta: '/alertas', texto: 'Alertas de stock' },
  { ruta: '/proveedores', texto: 'Proveedores' },
  { ruta: '/ordenes-compra', texto: 'Órdenes de compra' }
]

export default function Layout() {
  const [abierto, setAbierto] = useState(false)
  const ubicacion = useLocation()

  // cierra el menú al cambiar de pantalla (celular)
  useEffect(() => setAbierto(false), [ubicacion.pathname])

  useEffect(() => {
    if (!abierto) return undefined
    const alTeclear = (evento) => evento.key === 'Escape' && setAbierto(false)
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [abierto])

  return (
    <div className="app">
      <header className="barra-movil">
        <span className="barra-movil__marca">SVR · Inventario</span>
        <button
          type="button"
          className="btn btn--secundario btn--chico"
          aria-expanded={abierto}
          aria-controls="menu-lateral"
          onClick={() => setAbierto((v) => !v)}
        >
          {abierto ? 'Cerrar menú' : 'Menú'}
        </button>
      </header>

      <aside id="menu-lateral" className="lateral" data-abierto={abierto}>
        <NavLink to="/" className="marca" end>
          <span className="marca__nombre">SVR</span>
          <span className="marca__sub">Ropa deportiva y de trabajo</span>
        </NavLink>

        <nav aria-label="Inventario">
          <p className="menu__titulo">Inventario</p>
          <ul className="menu">
            {opciones.map((opcion) => (
              <li key={opcion.ruta}>
                <NavLink to={opcion.ruta} end={opcion.fin}>
                  {opcion.texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {abierto && <div className="velo" onClick={() => setAbierto(false)} aria-hidden="true" />}

      <main className="contenido">
        <Outlet />
      </main>
    </div>
  )
}
