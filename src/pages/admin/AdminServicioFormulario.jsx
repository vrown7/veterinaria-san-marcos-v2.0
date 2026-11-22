// Página admin: nuevo servicio o editar servicio (la misma página, según la URL).
// Al guardar envía los datos a la API: POST /servicios o PUT /servicios/{id}.
import { useState } from 'react'
import { Alert, Card } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import FormularioServicio from '../../components/organisms/FormularioServicio'
import Cargando from '../../components/atoms/Cargando'
import { useServicios } from '../../context/ServiciosContext'

function AdminServicioFormulario() {
  const { id } = useParams()
  const { servicios, cargando, categorias, crear, actualizar } = useServicios()
  const navegar = useNavigate()
  const [errorGuardar, setErrorGuardar] = useState('')
  const [guardando, setGuardando] = useState(false)
  const servicio = id ? servicios.find((s) => s.id === Number(id)) : null

  if (cargando) {
    return (
      <PlantillaAdmin titulo="Servicio">
        <Cargando texto="Cargando servicio..." />
      </PlantillaAdmin>
    )
  }

  if (id && !servicio) {
    return (
      <PlantillaAdmin titulo="Servicio no encontrado">
        <Link to="/admin/servicios">Volver a servicios</Link>
      </PlantillaAdmin>
    )
  }

  // Al editar, el propio código no cuenta como repetido.
  const codigosUsados = servicios.filter((s) => s.id !== servicio?.id).map((s) => s.codigo)

  async function guardar(datos) {
    setErrorGuardar('')
    setGuardando(true)
    try {
      if (servicio) {
        await actualizar(servicio.id, datos)
        navegar(`/admin/servicios/${servicio.id}`)
      } else {
        const nuevo = await crear(datos)
        navegar(`/admin/servicios/${nuevo.id}`)
      }
    } catch (error) {
      // 400 (datos inválidos), 409 (código repetido) o 403 (sin permiso).
      const detalles = Object.values(error.detalles ?? {})
      setErrorGuardar(detalles.length > 0 ? detalles.join(' ') : error.message)
      setGuardando(false)
    }
  }

  return (
    <PlantillaAdmin
      titulo={servicio ? `Editar: ${servicio.nombre}` : 'Nuevo servicio'}
      acciones={
        <Link to="/admin/servicios" className="btn btn-outline-vsm btn-sm">
          ← Volver
        </Link>
      }
    >
      {errorGuardar && (
        <Alert variant="danger" role="alert">
          {errorGuardar}
        </Alert>
      )}
      <Card className="tarjeta-formulario">
        <Card.Body className="p-4">
          <FormularioServicio
            servicio={servicio}
            categorias={categorias}
            codigosUsados={codigosUsados}
            onGuardar={guardar}
            guardando={guardando}
            textoBoton={servicio ? 'Guardar cambios' : 'Crear servicio'}
          />
        </Card.Body>
      </Card>
    </PlantillaAdmin>
  )
}

export default AdminServicioFormulario
