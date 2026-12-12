// Página: mascotas del dueño. Puede registrarlas, editarlas y abrir su ficha clínica.
// Arriba aparecen los avisos de vacunas por vencer (GET /vacunas/avisos).
import { useEffect, useState } from 'react'
import { Alert, Card, Col, Container, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import PlantillaPublica from '../components/templates/PlantillaPublica'
import FormularioMascota from '../components/organisms/FormularioMascota'
import AvisosVacunas from '../components/organisms/AvisosVacunas'
import EtiquetaEspecie from '../components/atoms/EtiquetaEspecie'
import Boton from '../components/atoms/Boton'
import Cargando from '../components/atoms/Cargando'
import * as mascotaService from '../services/mascotaService'
import { calcularEdad } from '../utils/fichas'

function MisMascotas() {
  const [mascotas, setMascotas] = useState(null)
  const [avisos, setAvisos] = useState([])
  // null = sin formulario, 'nueva' = registrar, objeto = editar esa mascota
  const [editando, setEditando] = useState(null)
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })
  const [guardando, setGuardando] = useState(false)

  async function cargar() {
    const [lista, porVencer] = await Promise.all([mascotaService.listarMascotas(), mascotaService.avisosVacunas()])
    setMascotas(lista)
    setAvisos(porVencer)
  }

  useEffect(() => {
    cargar().catch((e) => {
      setMascotas([])
      setMensaje({ tipo: 'danger', texto: e.message })
    })
  }, [])

  async function guardar(datos) {
    setGuardando(true)
    try {
      if (editando === 'nueva') await mascotaService.crearMascota(datos)
      else await mascotaService.actualizarMascota(editando.id, datos)
      setMensaje({ tipo: 'success', texto: `${datos.nombre} quedó guardada.` })
      setEditando(null)
      await cargar()
    } catch (e) {
      const detalles = Object.values(e.detalles ?? {})
      setMensaje({ tipo: 'danger', texto: detalles.length ? detalles.join(' ') : e.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <PlantillaPublica>
      <Container as="section" className="py-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h1 className="seccion__titulo mb-1">Mis mascotas</h1>
            <p className="seccion__intro mb-0">Registra a tus mascotas para pedir citas y revisar su historial clínico.</p>
          </div>
          <Boton texto="+ Registrar mascota" onClick={() => setEditando('nueva')} />
        </div>
        {mensaje.texto && (
          <Alert variant={mensaje.tipo} dismissible onClose={() => setMensaje({ tipo: '', texto: '' })}>
            {mensaje.texto}
          </Alert>
        )}
        <AvisosVacunas avisos={avisos} rutaFicha={(id) => `/mis-mascotas/${id}`} />
        {editando && (
          <Card className="tarjeta-formulario mb-4">
            <Card.Body>
              <h2 className="fs-5">{editando === 'nueva' ? 'Registrar mascota' : `Editar: ${editando.nombre}`}</h2>
              <FormularioMascota
                key={editando === 'nueva' ? 'nueva' : editando.id}
                mascota={editando === 'nueva' ? null : editando}
                onGuardar={guardar}
                onCancelar={() => setEditando(null)}
                deshabilitado={guardando}
              />
            </Card.Body>
          </Card>
        )}
        {mascotas === null ? (
          <Cargando texto="Cargando tus mascotas..." />
        ) : mascotas.length === 0 ? (
          <p className="text-muted">Todavía no registras mascotas.</p>
        ) : (
          <Row className="g-3">
            {mascotas.map((m) => (
              <Col key={m.id} xs={12} md={6} lg={4}>
                <Card className="tarjeta-formulario h-100">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <h2 className="fs-4 mb-1">{m.nombre}</h2>
                      <EtiquetaEspecie especie={m.especie} />
                    </div>
                    <p className="text-muted mb-3">
                      {[m.raza, m.sexo, calcularEdad(m.fechaNacimiento), m.peso && `${m.peso} kg`].filter(Boolean).join(' · ')}
                    </p>
                    <div className="d-flex gap-2 flex-wrap">
                      <Link to={`/mis-mascotas/${m.id}`} className="btn btn-vsm btn-sm">
                        Ver ficha clínica
                      </Link>
                      <Boton size="sm" variante="outline-vsm" texto="Editar" onClick={() => setEditando(m)} />
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </PlantillaPublica>
  )
}

export default MisMascotas
