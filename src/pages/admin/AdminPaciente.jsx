// Página admin: ficha clínica de un paciente. El personal edita sus datos y registra la
// atención de la consulta (diagnóstico, tratamiento, medicamentos, vacunas y próximo control).
// Con ?cita=ID la atención queda asociada a esa cita, que pasa a "Atendida".
import { useEffect, useState } from 'react'
import { Alert, Card } from 'react-bootstrap'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import FichaClinica from '../../components/organisms/FichaClinica'
import FormularioAtencion from '../../components/organisms/FormularioAtencion'
import FormularioMascota from '../../components/organisms/FormularioMascota'
import Boton from '../../components/atoms/Boton'
import Cargando from '../../components/atoms/Cargando'
import { useCitas } from '../../context/CitasContext'
import * as mascotaService from '../../services/mascotaService'

function AdminPaciente() {
  const { id } = useParams()
  const [parametros] = useSearchParams()
  const { citas, recargar } = useCitas()
  const [historial, setHistorial] = useState(null)
  const [error, setError] = useState('')
  const [editando, setEditando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })

  useEffect(() => {
    mascotaService
      .obtenerHistorial(id)
      .then(setHistorial)
      .catch((e) => setError(e.message))
  }, [id])

  // Citas confirmadas de este paciente: son las que se pueden atender.
  const confirmadas = citas.filter((c) => c.mascotaId === Number(id) && c.estado === 'Confirmada')
  const citaInicial = Number(parametros.get('cita')) || undefined

  function mostrarError(e) {
    const detalles = Object.values(e.detalles ?? {})
    setMensaje({ tipo: 'danger', texto: detalles.length ? detalles.join(' ') : e.message })
  }

  async function registrar(datos) {
    setGuardando(true)
    try {
      setHistorial(await mascotaService.registrarAtencion(id, datos))
      await recargar() // la cita atendida cambia de estado
      setMensaje({ tipo: 'success', texto: 'Atención registrada en la ficha.' })
    } catch (e) {
      mostrarError(e)
    } finally {
      setGuardando(false)
    }
  }

  async function editar(datos) {
    try {
      await mascotaService.actualizarMascota(id, datos)
      setHistorial(await mascotaService.obtenerHistorial(id))
      setEditando(false)
      setMensaje({ tipo: 'success', texto: 'Datos del paciente actualizados.' })
    } catch (e) {
      mostrarError(e)
    }
  }

  const volver = (
    <Link to="/admin/pacientes" className="btn btn-outline-vsm btn-sm">
      ← Pacientes
    </Link>
  )

  if (error) {
    return (
      <PlantillaAdmin titulo="Ficha no disponible" acciones={volver}>
        <Alert variant="danger">{error}</Alert>
      </PlantillaAdmin>
    )
  }
  if (!historial) {
    return (
      <PlantillaAdmin titulo="Ficha clínica" acciones={volver}>
        <Cargando texto="Cargando la ficha..." />
      </PlantillaAdmin>
    )
  }

  return (
    <PlantillaAdmin titulo={`Ficha de ${historial.mascota.nombre}`} acciones={volver}>
      {mensaje.texto && (
        <Alert variant={mensaje.tipo} dismissible onClose={() => setMensaje({ tipo: '', texto: '' })} role="alert">
          {mensaje.texto}
        </Alert>
      )}
      <Card className="tarjeta-formulario mb-4">
        <Card.Body>
          <h2 className="fs-5">Registrar atención</h2>
          <FormularioAtencion
            key={historial.atenciones.length}
            citas={confirmadas}
            citaInicial={confirmadas.some((c) => c.id === citaInicial) ? citaInicial : undefined}
            onGuardar={registrar}
            deshabilitado={guardando}
          />
        </Card.Body>
      </Card>
      <FichaClinica historial={historial} />
      <Card className="tarjeta-formulario mt-4">
        <Card.Body>
          {editando ? (
            <>
              <h2 className="fs-5">Editar datos del paciente</h2>
              <FormularioMascota mascota={historial.mascota} onGuardar={editar} onCancelar={() => setEditando(false)} />
            </>
          ) : (
            <Boton variante="outline-vsm" texto="Editar datos del paciente" onClick={() => setEditando(true)} />
          )}
        </Card.Body>
      </Card>
    </PlantillaAdmin>
  )
}

export default AdminPaciente
