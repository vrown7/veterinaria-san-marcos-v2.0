// Página admin: pacientes (mascotas) de la clínica. La recepción busca una ficha,
// la abre o crea la ficha de un paciente nuevo indicando su dueño.
import { useEffect, useState } from 'react'
import { Alert, Card, Col, Form, Row, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import FormularioMascota from '../../components/organisms/FormularioMascota'
import AvisosVacunas from '../../components/organisms/AvisosVacunas'
import Boton from '../../components/atoms/Boton'
import Cargando from '../../components/atoms/Cargando'
import { useCitas } from '../../context/CitasContext'
import * as mascotaService from '../../services/mascotaService'
import { normalizar } from '../../utils/filtros'

function AdminPacientes() {
  const { citas } = useCitas()
  const [mascotas, setMascotas] = useState(null)
  const [avisos, setAvisos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [creando, setCreando] = useState(false)
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })

  async function cargar() {
    const [lista, porVencer] = await Promise.all([mascotaService.listarMascotas(), mascotaService.avisosVacunas()])
    setMascotas(lista)
    setAvisos(porVencer)
  }

  useEffect(() => {
    cargar().catch((e) => setMensaje({ tipo: 'danger', texto: e.message }))
  }, [])

  // Dueños conocidos: los que ya tienen mascotas o pidieron citas (sin repetir).
  const duenos = [
    ...(mascotas ?? []).map((m) => ({ id: m.usuarioId, nombre: m.dueno })),
    ...citas.map((c) => ({ id: c.usuarioId, nombre: `${c.nombre} ${c.apellidos} (${c.correo})` })),
  ].filter((d, i, lista) => lista.findIndex((x) => x.id === d.id) === i)

  const texto = normalizar(busqueda)
  const visibles = (mascotas ?? []).filter((m) => !texto || [m.nombre, m.dueno, m.especie].some((c) => normalizar(c).includes(texto)))

  async function crear(datos) {
    try {
      const nueva = await mascotaService.crearMascota(datos)
      setMensaje({ tipo: 'success', texto: `Se creó la ficha de ${nueva.nombre}.` })
      setCreando(false)
      await cargar()
    } catch (e) {
      const detalles = Object.values(e.detalles ?? {})
      setMensaje({ tipo: 'danger', texto: detalles.length ? detalles.join(' ') : e.message })
    }
  }

  return (
    <PlantillaAdmin titulo="Pacientes" acciones={<Boton texto="+ Nueva ficha" onClick={() => setCreando(true)} />}>
      {mensaje.texto && (
        <Alert variant={mensaje.tipo} dismissible onClose={() => setMensaje({ tipo: '', texto: '' })}>
          {mensaje.texto}
        </Alert>
      )}
      <AvisosVacunas avisos={avisos} conDueno rutaFicha={(id) => `/admin/pacientes/${id}`} />
      {creando && (
        <Card className="tarjeta-formulario mb-4">
          <Card.Body>
            <h2 className="fs-5">Nueva ficha de paciente</h2>
            <FormularioMascota duenos={duenos} onGuardar={crear} onCancelar={() => setCreando(false)} />
          </Card.Body>
        </Card>
      )}
      <Card className="tarjeta-formulario">
        <Card.Body>
          <Row className="mb-3">
            <Col xs={12} md={6}>
              <Form.Control
                type="search"
                placeholder="Buscar por mascota, dueño o especie"
                aria-label="Buscar pacientes"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </Col>
          </Row>
          {mascotas === null ? (
            <Cargando texto="Cargando pacientes..." />
          ) : (
            <Table responsive className="tabla-vsm align-middle mb-0">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Especie</th>
                  <th>Dueño</th>
                  <th className="text-end">Ficha</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((m) => (
                  <tr key={m.id}>
                    <td className="fw-semibold">{m.nombre}</td>
                    <td>
                      {m.especie} {m.raza && <span className="text-muted small">· {m.raza}</span>}
                    </td>
                    <td>{m.dueno}</td>
                    <td className="text-end">
                      <Link to={`/admin/pacientes/${m.id}`} className="btn btn-sm btn-outline-vsm">
                        Abrir ficha
                      </Link>
                    </td>
                  </tr>
                ))}
                {visibles.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-muted">
                      No hay pacientes que coincidan.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </PlantillaAdmin>
  )
}

export default AdminPacientes
