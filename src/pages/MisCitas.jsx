// Página: citas del dueño que inició sesión, con su estado.
// La API ya entrega solo las citas de este usuario (el backend lo controla).
import { useState } from 'react'
import { Alert, Container } from 'react-bootstrap'
import PlantillaPublica from '../components/templates/PlantillaPublica'
import ListaMisCitas from '../components/organisms/ListaMisCitas'
import Cargando from '../components/atoms/Cargando'
import { useAuth } from '../context/AuthContext'
import { useCitas } from '../context/CitasContext'

function MisCitas() {
  const { usuario } = useAuth()
  const { citas, cargando, error, aceptarPropuesta, cambiarEstado } = useCitas()
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })
  // El personal también tiene sesión: aquí se muestran solo las citas pedidas por este usuario.
  const mias = citas.filter((c) => c.usuarioId === usuario.id).sort((a, b) => b.id - a.id)

  // Ejecuta la acción en la API y muestra el resultado (éxito o el error que responde el backend).
  async function ejecutar(accion, textoExito) {
    try {
      await accion()
      setMensaje({ tipo: 'success', texto: textoExito })
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message })
    }
  }

  return (
    <PlantillaPublica>
      <Container as="section" className="py-5">
        <h1 className="seccion__titulo">Mis citas</h1>
        <p className="seccion__intro">Revisa el estado de tus solicitudes y responde a los cambios de horario.</p>
        {(mensaje.texto || error) && (
          <Alert variant={mensaje.texto ? mensaje.tipo : 'danger'} dismissible onClose={() => setMensaje({ tipo: '', texto: '' })}>
            {mensaje.texto || error}
          </Alert>
        )}
        {cargando ? (
          <Cargando texto="Cargando tus citas..." />
        ) : (
          <ListaMisCitas
            citas={mias}
            onAceptarPropuesta={(id) => ejecutar(() => aceptarPropuesta(id), 'Aceptaste el nuevo horario: tu cita quedó confirmada.')}
            onCancelar={(id) => ejecutar(() => cambiarEstado(id, 'Cancelada'), 'Tu cita quedó cancelada.')}
          />
        )}
      </Container>
    </PlantillaPublica>
  )
}

export default MisCitas
