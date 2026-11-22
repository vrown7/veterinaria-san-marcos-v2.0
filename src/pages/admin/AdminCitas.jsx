// Página admin: listado de solicitudes de cita, con filtro por estado.
import { useState } from 'react'
import { Alert, Card, Form } from 'react-bootstrap'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import TablaCitas from '../../components/organisms/TablaCitas'
import Cargando from '../../components/atoms/Cargando'
import { useCitas } from '../../context/CitasContext'
import { ESTADOS_CITA } from '../../utils/agenda'

function AdminCitas() {
  const { citas, cargando, error } = useCitas()
  const [estado, setEstado] = useState('')
  const visibles = citas.filter((c) => !estado || c.estado === estado).sort((a, b) => b.id - a.id)

  return (
    <PlantillaAdmin
      titulo="Solicitudes de cita"
      acciones={
        <Form.Select aria-label="Filtrar por estado" value={estado} onChange={(e) => setEstado(e.target.value)} className="w-auto">
          <option value="">Todos los estados</option>
          {ESTADOS_CITA.map((e) => (
            <option key={e}>{e}</option>
          ))}
        </Form.Select>
      }
    >
      {error && (
        <Alert variant="danger" role="alert">
          {error}
        </Alert>
      )}
      <Card className="tarjeta-formulario">
        <Card.Body>
          {cargando ? <Cargando texto="Cargando solicitudes..." /> : <TablaCitas citas={visibles} />}
        </Card.Body>
      </Card>
    </PlantillaAdmin>
  )
}

export default AdminCitas
