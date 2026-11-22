// Pruebas del servicio de citas con un mock de fetch (guía 15).
import { aceptarPropuesta, cambiarEstado, crearCita } from './citaService'

function respuesta(estado, cuerpo) {
  return { ok: estado >= 200 && estado < 300, status: estado, json: async () => cuerpo }
}

describe('services/citaService', () => {
  afterEach(() => vi.restoreAllMocks())

  test('crearCita envía la solicitud por POST y devuelve la cita creada', async () => {
    const cita = { id: 1, numero: 'SOL-00001', estado: 'Pendiente' }
    const espia = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(201, cita))

    const creada = await crearCita({ mascota: 'Toby', items: [{ servicioId: 4, cantidad: 1 }] })

    expect(creada).toEqual(cita)
    const [url, opciones] = espia.mock.calls[0]
    expect(url).toMatch(/\/api\/v1\/citas$/)
    expect(opciones.method).toBe('POST')
  })

  test('confirmar en un horario ocupado devuelve el error 409 de la regla de negocio', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      respuesta(409, { error: 'Ese horario ya tiene una cita confirmada. Propón otro horario.' }),
    )

    await expect(cambiarEstado(2, 'Confirmada')).rejects.toMatchObject({
      estado: 409,
      message: 'Ese horario ya tiene una cita confirmada. Propón otro horario.',
    })
  })

  test('cambiarEstado usa PATCH con el estado nuevo', async () => {
    const espia = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, { id: 2, estado: 'Cancelada' }))

    await cambiarEstado(2, 'Cancelada')

    const [url, opciones] = espia.mock.calls[0]
    expect(url).toMatch(/\/citas\/2\/estado$/)
    expect(opciones.method).toBe('PATCH')
    expect(JSON.parse(opciones.body)).toEqual({ estado: 'Cancelada' })
  })

  test('aceptarPropuesta llama a la ruta de aceptar del dueño', async () => {
    const espia = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, { id: 2, estado: 'Confirmada' }))

    await aceptarPropuesta(2)

    expect(espia.mock.calls[0][0]).toMatch(/\/citas\/2\/aceptar-propuesta$/)
  })
})
