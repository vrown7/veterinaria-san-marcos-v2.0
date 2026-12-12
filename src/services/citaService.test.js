// Pruebas de citaService con un mock de Axios (guía 15): filtros de la agenda,
// disponibilidad de horarios y la regla del horario ocupado.
import { clienteApi, guardarToken } from './api'
import { cambiarEstado, crearCita, listarCitas, obtenerDisponibilidad } from './citaService'

function simular(estado, cuerpo) {
  const espia = vi.spyOn(clienteApi, 'request')
  if (estado >= 200 && estado < 300) espia.mockResolvedValue({ status: estado, data: cuerpo })
  else espia.mockRejectedValue({ response: { status: estado, data: cuerpo } })
  return espia
}

describe('services/citaService (API)', () => {
  beforeEach(() => guardarToken('token-de-prueba'))
  afterEach(() => vi.restoreAllMocks())

  test('sin filtros pide todas las citas que el usuario puede ver', async () => {
    const espia = simular(200, [])
    await listarCitas()
    expect(espia.mock.calls[0][0].url).toBe('/citas')
  })

  test('el historial de un usuario y la agenda del día usan filtros', async () => {
    const espia = simular(200, [])
    await listarCitas({ usuarioId: 5 })
    await listarCitas({ fecha: '2026-12-15', estado: 'Confirmada' })
    expect(espia.mock.calls[0][0].url).toBe('/citas?usuarioId=5')
    expect(espia.mock.calls[1][0].url).toBe('/citas?fecha=2026-12-15&estado=Confirmada')
  })

  test('consulta la disponibilidad de un día', async () => {
    const espia = simular(200, [{ hora: '10:00', disponible: false }])
    const horarios = await obtenerDisponibilidad('2026-12-15')
    expect(horarios[0].disponible).toBe(false)
    expect(espia.mock.calls[0][0].url).toBe('/citas/disponibilidad?fecha=2026-12-15')
  })

  test('pedir una cita para una mascota ajena lanza el 403', async () => {
    simular(403, { error: 'Solo puedes pedir citas para tus mascotas' })
    await expect(crearCita({ mascotaId: 9 })).rejects.toMatchObject({ estado: 403 })
  })

  test('confirmar un horario ocupado lanza el 409', async () => {
    simular(409, { error: 'Ese horario ya tiene una cita confirmada. Propón otro horario.' })
    await expect(cambiarEstado(2, 'Confirmada')).rejects.toMatchObject({ estado: 409 })
  })
})
