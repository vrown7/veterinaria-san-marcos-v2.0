// Página: confirmación de la solicitud (checkout). Pide los datos del dueño, cuál de sus
// mascotas, el motivo y la fecha/hora. Al confirmar envía la cita a la API (POST /citas) y muestra el resultado.
// Exige sesión: la cita queda a nombre del usuario que inició sesión.
import { useEffect, useRef, useState } from 'react'
import { Alert, Card, Col, Container, Row } from 'react-bootstrap'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import PlantillaPublica from '../components/templates/PlantillaPublica'
import DetalleSolicitud from '../components/organisms/DetalleSolicitud'
import FormularioSolicitudCita from '../components/organisms/FormularioSolicitudCita'
import Cargando from '../components/atoms/Cargando'
import { listarMascotas } from '../services/mascotaService'
import { useAuth } from '../context/AuthContext'
import { useCitas } from '../context/CitasContext'
import { useServicios } from '../context/ServiciosContext'
import { useSolicitud } from '../context/SolicitudContext'

function ConfirmarSolicitud() {
  const { items, limpiar } = useSolicitud()
  const { usuario } = useAuth()
  const { crear } = useCitas()
  const [enviando, setEnviando] = useState(false)
  const { recargar } = useServicios()
  const navegar = useNavigate()
  // Marca que la solicitud ya se envió: al vaciarla no hay que redirigir a "Mi solicitud",
  // sino dejar que se abra la página de resultado.
  const enviada = useRef(false)
  // Mascotas del dueño (null mientras cargan): la cita se pide para una de ellas.
  const [mascotas, setMascotas] = useState(null)

  useEffect(() => {
    listarMascotas()
      .then(setMascotas)
      .catch(() => setMascotas([]))
  }, [])

  if (items.length === 0 && !enviada.current) {
    return <Navigate to="/solicitud" replace />
  }

  async function confirmar(datos) {
    setEnviando(true)
    try {
      // Solo se envía qué servicio y cuántos: el backend calcula precios, total y descuenta cupos.
      const pedidos = items.map((item) => ({
        servicioId: item.servicioId,
        cantidad: item.cantidad,
        fueraDeHorario: item.clave.endsWith('-fh'),
      }))
      const cita = await crear({ ...datos, items: pedidos })
      enviada.current = true
      await recargar() // los cupos del catálogo cambiaron
      limpiar()
      navegar('/solicitud/resultado', { state: { exito: true, cita } })
    } catch (error) {
      // La solicitud no se borra: el dueño puede corregirla y volver a intentarlo.
      // Por ejemplo: 409 si un servicio se quedó sin cupos, o 400 si un dato no es válido.
      const detalles = Object.values(error.detalles ?? {})
      navegar('/solicitud/resultado', { state: { exito: false, mensaje: detalles.length ? detalles.join(' ') : error.message } })
    }
  }

  return (
    <PlantillaPublica>
      <Container as="section" className="py-5">
        <h1 className="seccion__titulo">Confirmar solicitud de cita</h1>
        <p className="seccion__intro">
          Completa los datos. La recepcionista revisará tu solicitud y la confirmará o te propondrá otro horario.
        </p>
        <Row className="g-4">
          <Col xs={12} lg={7}>
            <Card className="tarjeta-formulario">
              <Card.Body className="p-4">
                {mascotas === null ? (
                  <Cargando texto="Cargando tus mascotas..." />
                ) : mascotas.length === 0 ? (
                  <Alert variant="warning" className="mb-0">
                    Para pedir una cita primero registra a tu mascota.{' '}
                    <Link to="/mis-mascotas" className="alert-link">
                      Registrar mascota
                    </Link>
                  </Alert>
                ) : (
                  <FormularioSolicitudCita usuario={usuario} mascotas={mascotas} onConfirmar={confirmar} deshabilitado={enviando} />
                )}
              </Card.Body>
            </Card>
          </Col>
          <Col xs={12} lg={5}>
            <Card className="tarjeta-formulario">
              <Card.Body>
                <h2 className="fs-5">Servicios solicitados</h2>
                <DetalleSolicitud items={items} />
                <Link to="/solicitud" className="small d-inline-block mt-3">
                  Modificar solicitud
                </Link>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </PlantillaPublica>
  )
}

export default ConfirmarSolicitud
