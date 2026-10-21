import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FaArrowLeft,
  FaSearch,
  FaShoppingCart,
  FaPlus,
  FaTshirt,
  FaHardHat,
  FaShoePrints,
  FaCheck,
} from 'react-icons/fa';
import { productosPrueba, subcategorias } from './datosPrueba.js';
import './Estilos.css';

export default function Catalogo({ carrito, alAgregar, cantidadCarrito }) {
  const [parametros, setParametros] = useSearchParams();
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('ninguno');
  const [agregadoId, setAgregadoId] = useState(null);

  // La subcategoría viene de la URL: /catalogo?sub=gym
  const subcategoriaActiva = parametros.get('sub') || 'todas';
  const categoriaActiva = parametros.get('cat') || 'todas';

  const cambiarCategoria = (categoria) => {
    if (categoria === 'todas') {
      setParametros({});
    } else {
      setParametros({ cat: categoria });
    }
  };

  const cambiarSubcategoria = (sub) => {
    if (sub === 'todas') {
      setParametros(categoriaActiva === 'todas' ? {} : { cat: categoriaActiva });
    } else {
      const datos = subcategorias.find((s) => s.valor === sub);
      setParametros({ cat: datos.categoria, sub: sub });
    }
  };

  // Subcategorías que se muestran según la categoría elegida
  const subcategoriasVisibles = subcategorias.filter(
    (s) => s.valor === 'todas' || categoriaActiva === 'todas' || s.categoria === categoriaActiva
  );

  let productosFiltrados = productosPrueba.filter((producto) => {
    const coincideCategoria =
      categoriaActiva === 'todas' || producto.categoria === categoriaActiva;
    const coincideSub =
      subcategoriaActiva === 'todas' || producto.subcategoria === subcategoriaActiva;
    const coincideBusqueda = producto.nombre
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase());
    return coincideCategoria && coincideSub && coincideBusqueda;
  });

  if (orden === 'menor') {
    productosFiltrados = [...productosFiltrados].sort((a, b) => a.precio - b.precio);
  } else if (orden === 'mayor') {
    productosFiltrados = [...productosFiltrados].sort((a, b) => b.precio - a.precio);
  }

  const obtenerIcono = (producto) => {
    if (producto.subcategoria === 'calzado') return <FaShoePrints />;
    if (producto.categoria === 'Ropa de Trabajo') return <FaHardHat />;
    return <FaTshirt />;
  };

  const agregarProducto = (producto) => {
    alAgregar(producto);
    setAgregadoId(producto.id);
    setTimeout(() => setAgregadoId(null), 1200);
  };

  return (
    <div className="catalogo-pagina">
      <header className="catalogo-encabezado">
        <div className="catalogo-encabezado-fila">
          <Link to="/" className="carrito-volver">
            <FaArrowLeft /> Volver al inicio
          </Link>
          <Link to="/carrito" className="catalogo-boton-carrito">
            <FaShoppingCart /> Mi Carrito
            <span className="inicio-contador">{cantidadCarrito}</span>
          </Link>
        </div>
        <h1>Catálogo</h1>
      </header>

      <div className="catalogo-contenido">
        {/* Herramientas */}
        <div className="catalogo-herramientas">
          <div className="bitacora-buscador">
            <FaSearch />
            <input
              type="text"
              placeholder="Buscar producto..."
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
            />
          </div>

          <select
            className="bitacora-filtro"
            value={orden}
            onChange={(evento) => setOrden(evento.target.value)}
          >
            <option value="ninguno">Ordenar por</option>
            <option value="menor">Precio: menor a mayor</option>
            <option value="mayor">Precio: mayor a menor</option>
          </select>
        </div>

        {/* Categorías */}
        <div className="catalogo-chips">
          {['todas', 'Ropa Deportiva', 'Ropa de Trabajo'].map((categoria) => (
            <button
              key={categoria}
              type="button"
              className={
                categoriaActiva === categoria ? 'catalogo-chip chip-activo' : 'catalogo-chip'
              }
              onClick={() => cambiarCategoria(categoria)}
            >
              {categoria === 'todas' ? 'Todos' : categoria}
            </button>
          ))}
        </div>

        {/* Subcategorías */}
        <div className="catalogo-chips catalogo-chips-sub">
          {subcategoriasVisibles.map((sub) => (
            <button
              key={sub.valor}
              type="button"
              className={
                subcategoriaActiva === sub.valor
                  ? 'catalogo-chip chip-activo'
                  : 'catalogo-chip'
              }
              onClick={() => cambiarSubcategoria(sub.valor)}
            >
              {sub.texto}
            </button>
          ))}
        </div>

        <p className="catalogo-conteo">
          {productosFiltrados.length} producto(s) encontrado(s)
        </p>

        {/* Productos */}
        {productosFiltrados.length === 0 ? (
          <p className="carrito-vacio">No se encontraron productos con esos filtros.</p>
        ) : (
          <div className="catalogo-rejilla">
            {productosFiltrados.map((producto) => {
              const sinStock = producto.stock === 0;
              return (
                <div key={producto.id} className="catalogo-tarjeta">
                  <div className="catalogo-imagen">
                    {producto.imagen ? (
                      <img src={producto.imagen} alt={producto.nombre} />
                    ) : (
                      obtenerIcono(producto)
                    )}
                  </div>

                  <span className="catalogo-categoria">{producto.categoria}</span>
                  <h3>{producto.nombre}</h3>
                  <strong className="catalogo-precio">
                    Bs. {producto.precio.toFixed(2)}
                  </strong>

                  {sinStock ? (
                    <span className="catalogo-agotado">Agotado</span>
                  ) : (
                    <small className="catalogo-stock">
                      {producto.stock <= 8
                        ? 'Quedan pocas unidades (' + producto.stock + ')'
                        : 'Disponible'}
                    </small>
                  )}

                  <button
                    type="button"
                    className="catalogo-boton-agregar"
                    disabled={sinStock}
                    onClick={() => agregarProducto(producto)}
                  >
                    {agregadoId === producto.id ? (
                      <>
                        <FaCheck /> Agregado
                      </>
                    ) : (
                      <>
                        <FaPlus /> Agregar al carrito
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}