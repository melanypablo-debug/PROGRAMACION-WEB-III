import React, { useState } from 'react';
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaUserPlus,
  FaCheckCircle,
  FaTimesCircle,
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import './Estilos.css';

export default function Registro({ alRegistrarse }) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mensajeError, setMensajeError] = useState('');

  const navegar = useNavigate();

  // Requisitos de la contraseña
  const requisitos = [
    { texto: 'Mínimo 8 caracteres', cumple: contrasena.length >= 8 },
    { texto: 'Una letra mayúscula', cumple: /[A-Z]/.test(contrasena) },
    { texto: 'Una letra minúscula', cumple: /[a-z]/.test(contrasena) },
    { texto: 'Un número', cumple: /[0-9]/.test(contrasena) },
    { texto: 'Un símbolo (!@#$%...)', cumple: /[^A-Za-z0-9]/.test(contrasena) },
  ];

  const requisitosCumplidos = requisitos.filter((r) => r.cumple).length;

  let nivelFortaleza = 'vacia';
  let textoFortaleza = '';

  if (contrasena.length > 0) {
    if (requisitosCumplidos <= 2) {
      nivelFortaleza = 'debil';
      textoFortaleza = 'Débil';
    } else if (requisitosCumplidos <= 4) {
      nivelFortaleza = 'media';
      textoFortaleza = 'Media';
    } else {
      nivelFortaleza = 'fuerte';
      textoFortaleza = 'Fuerte';
    }
  }

  const manejarEnvio = (evento) => {
    evento.preventDefault();

    if (
      nombre.trim() === '' ||
      correo.trim() === '' ||
      contrasena === '' ||
      confirmacion === ''
    ) {
      setMensajeError('Por favor completa todos los campos');
      return;
    }

    if (requisitosCumplidos < 5) {
      setMensajeError('La contraseña no cumple todos los requisitos');
      return;
    }

    if (contrasena !== confirmacion) {
      setMensajeError('Las contraseñas no coinciden');
      return;
    }

    setMensajeError('');
    console.log('Registrando usuario:', nombre, correo);

    if (alRegistrarse) {
      alRegistrarse({ nombre, correo, contrasena, rol: 'cliente' });
    }

    navegar('/login');
  };

  return (
    <div className="contenedor-login">
      <form className="formulario-login" onSubmit={manejarEnvio}>
        <FaUserPlus className="icono-principal-login" />
        <h2>Crear cuenta</h2>
        <p className="subtitulo-login">SVR SPORT &amp; WORK</p>

        <label htmlFor="nombre">Nombre completo</label>
        <div className="campo-con-icono">
          <FaUser className="icono-campo" />
          <input
            id="nombre"
            type="text"
            placeholder="Tu nombre"
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
          />
        </div>

        <label htmlFor="correo">Correo electrónico</label>
        <div className="campo-con-icono">
          <FaEnvelope className="icono-campo" />
          <input
            id="correo"
            type="email"
            placeholder="correo@ejemplo.com"
            value={correo}
            onChange={(evento) => setCorreo(evento.target.value)}
          />
        </div>

        <label htmlFor="contrasena">Contraseña</label>
        <div className="campo-con-icono">
          <FaLock className="icono-campo" />
          <input
            id="contrasena"
            type={mostrarContrasena ? 'text' : 'password'}
            placeholder="Crea una contraseña"
            value={contrasena}
            onChange={(evento) => setContrasena(evento.target.value)}
          />
          <button
            type="button"
            className="boton-ojo"
            onClick={() => setMostrarContrasena(!mostrarContrasena)}
          >
            {mostrarContrasena ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>

        {/* Medidor de fortaleza */}
        {contrasena.length > 0 && (
          <div className="medidor-fortaleza">
            <div className="barra-fortaleza">
              <div className={`relleno-fortaleza ${nivelFortaleza}`}></div>
            </div>
            <span className={`texto-fortaleza ${nivelFortaleza}`}>
              {textoFortaleza}
            </span>
          </div>
        )}

        {/* Lista de requisitos */}
        <ul className="lista-requisitos">
          {requisitos.map((requisito) => (
            <li
              key={requisito.texto}
              className={requisito.cumple ? 'requisito-cumplido' : 'requisito-pendiente'}
            >
              {requisito.cumple ? <FaCheckCircle /> : <FaTimesCircle />}
              {requisito.texto}
            </li>
          ))}
        </ul>

        <label htmlFor="confirmacion">Confirmar contraseña</label>
        <div className="campo-con-icono">
          <FaLock className="icono-campo" />
          <input
            id="confirmacion"
            type={mostrarContrasena ? 'text' : 'password'}
            placeholder="Repite la contraseña"
            value={confirmacion}
            onChange={(evento) => setConfirmacion(evento.target.value)}
          />
        </div>

        {mensajeError && <p className="mensaje-error">{mensajeError}</p>}

        <button type="submit" className="boton-ingresar">Registrarme</button>

        <Link to="/login">¿Ya tienes cuenta? Inicia sesión</Link>
      </form>
    </div>
  );
}