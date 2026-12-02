import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ToastProvider } from './components/Toast'
import { Link, useNavigate } from 'react-router-dom';
import { usuariosPrueba } from './datosPrueba.js';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './Estilos.css'
import App from './App.jsx'

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <App />
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>
);
