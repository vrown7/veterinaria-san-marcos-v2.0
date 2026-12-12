// Página: ficha clínica de una mascota del dueño (historial de atenciones y vacunas).
// Si el id es de una mascota ajena, la API responde 403 y se muestra el aviso.
import { useEffect, useState } from 'react'
import { Alert, Container } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import PlantillaPublica from '../components/templates/PlantillaPublica'
import FichaClinica from '../components/organisms/FichaClinica'
import Cargando from '../components/atoms/Cargando'
import { obtenerHistorial } from '../services/mascotaService'

function MiMascota() {
  const { id } = useParams()
  const [historial, setHistorial] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    obtenerHistorial(id)
      .then(setHistorial)
      .catch((e) => setError(e.message))
  }, [id])

  return (
    <PlantillaPublica>
      <Container as="section" className="py-5">
        <Link to="/mis-mascotas" className="small">
          ← Mis mascotas
        </Link>
        <h1 className="seccion__titulo mt-2">{historial ? `Ficha de ${historial.mascota.nombre}` : 'Ficha clínica'}</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        {!error && (historial ? <FichaClinica historial={historial} /> : <Cargando texto="Cargando la ficha..." />)}
      </Container>
    </PlantillaPublica>
  )
}

export default MiMascota
