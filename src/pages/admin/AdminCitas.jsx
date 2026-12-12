// Página admin: agenda de la recepción. Lista las solicitudes de cita con filtro por estado
// y por día (agenda del día, ordenada por hora).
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
  const [fecha, setFecha] = useState('')
  const visibles = citas
    .filter((c) => (!estado || c.estado === estado) && (!fecha || c.fecha === fecha))
    .sort((a, b) => (fecha ? a.hora.localeCompare(b.hora) : b.id - a.id))

  return (
    <PlantillaAdmin
      titulo="Agenda de citas"
      acciones={
        <div className="d-flex gap-2 flex-wrap">
          <Form.Control
            type="date"
            aria-label="Ver la agenda de un día"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="w-auto"
          />
          <Form.Select aria-label="Filtrar por estado" value={estado} onChange={(e) => setEstado(e.target.value)} className="w-auto">
            <option value="">Todos los estados</option>
            {ESTADOS_CITA.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </Form.Select>
        </div>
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
