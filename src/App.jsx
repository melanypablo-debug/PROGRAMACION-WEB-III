import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Inicio from './Inicio.jsx';
import Login from './Login.jsx';
import Registro from './Registro.jsx';
import RecuperarContrasena from './RecuperarContrasena.jsx';
import MiCarrito from './MiCarrito.jsx';
import Bitacora from './Bitacora.jsx';
import RutaProtegida from './RutaProtegida.jsx';
import { usuariosPrueba } from './datosPrueba.js';
import Catalogo from './Catalogo.jsx';
import Subcategoria from './Subcategoria.jsx';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Resumen from './pages/Resumen';
import Productos from './pages/Productos';
import Movimientos from './pages/Movimientos';
import Alertas from './pages/Alertas';
import Proveedores from './pages/Proveedores';
import OrdenesCompra from './pages/OrdenesCompra';

const TIEMPO_BLOQUEO_MS = 60 * 1000; // 1 minuto

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [listaUsuarios, setListaUsuarios] = useState(usuariosPrueba);
  const [carrito, setCarrito] = useState([]);
  const [intentosFallidos, setIntentosFallidos] = useState({});
  const [bloqueos, setBloqueos] = useState({});
  const [bitacora, setBitacora] = useState([]);

  // ----- Bitácora -----
  // tipo: exito | fallido | bloqueo | cierre | registro | contrasena
  const registrarBitacora = (correo, accion, tipo) => {
    const evento = {
      id: Date.now() + Math.random(),
      fecha: new Date().toISOString(),
      correo: correo,
      accion: accion,
      tipo: tipo,
    };
    setBitacora((anterior) => [evento, ...anterior]);
  };

  // ----- Sesión -----
  const iniciarSesion = (usuarioNuevo) => {
    setUsuario(usuarioNuevo);
    registrarBitacora(usuarioNuevo.correo, 'Inicio de sesión', 'exito');
  };

  const cerrarSesion = () => {
    if (usuario) {
      registrarBitacora(usuario.correo, 'Cierre de sesión', 'cierre');
    }
    setUsuario(null);
  };

  const registrarUsuario = (usuarioNuevo) => {
    const nuevo = { ...usuarioNuevo, id: listaUsuarios.length + 1 };
    setListaUsuarios([...listaUsuarios, nuevo]);
    registrarBitacora(usuarioNuevo.correo, 'Registro de usuario', 'registro');
  };

  const cambiarContrasena = (correo, nuevaContrasena) => {
    const listaActualizada = listaUsuarios.map((u) =>
      u.correo === correo ? { ...u, contrasena: nuevaContrasena } : u
    );
    setListaUsuarios(listaActualizada);
    registrarBitacora(correo, 'Cambio de contraseña', 'contrasena');
  };

  // ----- Intentos fallidos y bloqueo -----
  const registrarIntentoFallido = (correo) => {
    const intentosActuales = (intentosFallidos[correo] || 0) + 1;

    if (intentosActuales >= 3) {
      setBloqueos({ ...bloqueos, [correo]: Date.now() + TIEMPO_BLOQUEO_MS });
      setIntentosFallidos({ ...intentosFallidos, [correo]: 0 });
      registrarBitacora(correo, 'Intento fallido (3 de 3)', 'fallido');
      registrarBitacora(correo, 'Cuenta bloqueada por 3 intentos fallidos', 'bloqueo');
    } else {
      setIntentosFallidos({ ...intentosFallidos, [correo]: intentosActuales });
      registrarBitacora(correo, 'Intento fallido (' + intentosActuales + ' de 3)', 'fallido');
    }
  };

  const reiniciarIntentos = (correo) => {
    setIntentosFallidos({ ...intentosFallidos, [correo]: 0 });
  };

  // ----- Carrito -----
  const agregarAlCarrito = (producto) => {
    const yaExiste = carrito.find((p) => p.id === producto.id);

    if (yaExiste) {
      const carritoActualizado = carrito.map((p) =>
        p.id === producto.id ? { ...p, cantidad: p.cantidad + 1 } : p
      );
      setCarrito(carritoActualizado);
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  const quitarDelCarrito = (idProducto) => {
    setCarrito(carrito.filter((p) => p.id !== idProducto));
  };

  const cambiarCantidad = (idProducto, nuevaCantidad) => {
    if (nuevaCantidad < 1) {
      quitarDelCarrito(idProducto);
      return;
    }

    const carritoActualizado = carrito.map((p) =>
      p.id === idProducto ? { ...p, cantidad: nuevaCantidad } : p
    );
    setCarrito(carritoActualizado);
  };

  const vaciarCarrito = () => {
    setCarrito([]);
  };

  const cantidadCarrito = carrito.reduce((suma, p) => suma + p.cantidad, 0);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/catalogo/:sub"
          element={
            <Subcategoria
              alAgregar={agregarAlCarrito}
              cantidadCarrito={cantidadCarrito}
            />
          }
        />
        <Route
          path="/catalogo"
          element={
            <Catalogo
              carrito={carrito}
              alAgregar={agregarAlCarrito}
              cantidadCarrito={cantidadCarrito}
            />
          }
        />
        <Route
          path="/"
          element={
            <Inicio
              usuario={usuario}
              alCerrarSesion={cerrarSesion}
              cantidadCarrito={cantidadCarrito}
            />
          }
        />
        <Route
          path="/login"
          element={
            <Login
              alIniciarSesion={iniciarSesion}
              listaUsuarios={listaUsuarios}
              intentosFallidos={intentosFallidos}
              bloqueos={bloqueos}
              alFallar={registrarIntentoFallido}
              alReiniciarIntentos={reiniciarIntentos}
            />
          }
        />
        <Route
          path="/registro"
          element={<Registro alRegistrarse={registrarUsuario} />}
        />
        <Route
          path="/recuperar"
          element={
            <RecuperarContrasena
              listaUsuarios={listaUsuarios}
              alCambiarContrasena={cambiarContrasena}
            />
          }
        />
        <Route
          path="/carrito"
          element={
            <MiCarrito
              usuario={usuario}
              carrito={carrito}
              alAgregar={agregarAlCarrito}
              alCambiarCantidad={cambiarCantidad}
              alQuitar={quitarDelCarrito}
              alVaciar={vaciarCarrito}
            />
          }
        />
        <Route
          path="/bitacora"
          element={
            <RutaProtegida usuario={usuario} rolesPermitidos={['admin']}>
              <Bitacora bitacora={bitacora} />
            </RutaProtegida>
          }
        />
        <Route element={<Layout />}>
          <Route path="/resumen" element={<Resumen />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/movimientos" element={<Movimientos />} />
          <Route path="/alertas" element={<Alertas />} />
          <Route path="/proveedores" element={<Proveedores />} />
          <Route path="/ordenes-compra" element={<OrdenesCompra />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
