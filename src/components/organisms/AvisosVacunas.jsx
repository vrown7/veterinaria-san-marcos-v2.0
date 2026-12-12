// Organismo: avisos de vacunas por vencer o vencidas (mecanismo de aviso del sistema).
// Los datos vienen de GET /vacunas/avisos: el dueño ve solo los de sus mascotas.
import { Alert } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { formatearFecha } from '../../utils/agenda'
import { textoVencimiento } from '../../utils/fichas'

function AvisosVacunas(props) {
  const avisos = props.avisos || []
  if (avisos.length === 0) return null
  return (
    <Alert variant="warning" role="status">
      <h2 className="fs-6 fw-bold mb-2">Vacunas que requieren atención</h2>
      <ul className="mb-0 ps-3">
        {avisos.map((v) => (
          <li key={v.id}>
            <strong>{v.mascota}</strong>
            {props.conDueno && ` (${v.dueno})`}: {v.nombre} {textoVencimiento(v.diasParaVencer)} ({formatearFecha(v.fechaVencimiento)}).{' '}
            {props.rutaFicha && (
              <Link to={props.rutaFicha(v.mascotaId)} className="alert-link">
                Ver ficha
              </Link>
            )}
          </li>
        ))}
      </ul>
    </Alert>
  )
}

export default AvisosVacunas
