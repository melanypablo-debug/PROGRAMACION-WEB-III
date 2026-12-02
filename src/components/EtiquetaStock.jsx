// el stock se muestra como una etiqueta cosida de prenda; en naranja cuando está en el mínimo o por debajo
export default function EtiquetaStock({ stock, minimo }) {
  const bajo = minimo !== undefined && stock <= minimo
  return (
    <span className={`etiqueta${bajo ? ' etiqueta--bajo' : ''}`}>
      <span>{stock}</span>
      <span className="solo-lector"> unidades en stock</span>
      {bajo && <small>bajo</small>}
    </span>
  )
}
