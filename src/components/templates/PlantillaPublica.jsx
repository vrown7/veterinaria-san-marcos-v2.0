// Template: el esqueleto de toda página pública. Define DÓNDE va cada organismo
// (barra arriba, contenido al centro, pie abajo), sin decidir el contenido.
import { Alert, Container } from 'react-bootstrap'
import { useLocation } from 'react-router-dom'
import Footer from '../organisms/Footer'
import Navbar from '../organisms/Navbar'

function PlantillaPublica(props) {
  // Aviso enviado por RutaProtegida cuando el rol no tiene permiso para una página.
  const aviso = useLocation().state?.aviso

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      {aviso && (
        <Container className="pt-3">
          <Alert variant="warning" className="mb-0" role="alert">
            {aviso}
          </Alert>
        </Container>
      )}
      <main className="flex-grow-1">{props.children}</main>
      <Footer />
    </div>
  )
}

export default PlantillaPublica
