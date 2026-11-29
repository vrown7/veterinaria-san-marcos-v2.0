// Pruebas del servicio de citas con un mock de Axios (guía 15).
import { aceptarPropuesta, cambiarEstado, crearCita } from './citaService'
import { clienteApi } from './api'

// Simula la respuesta de Axios: con 2xx resuelve; con 4xx o 5xx rechaza
// con error.response, igual que hace Axios.
function simular(estado, cuerpo) {
  const espia = vi.spyOn(clienteApi, 'request')
  if (estado >= 200 && estado < 300) espia.mockResolvedValue({ status: estado, data: cuerpo })
  else espia.mockRejectedValue({ response: { status: estado, data: cuerpo } })
  return espia
}

describe('services/citaService', () => {
  afterEach(() => vi.restoreAllMocks())

  test('crearCita envía la solicitud por POST y devuelve la cita creada', async () => {
    const cita = { id: 1, numero: 'SOL-00001', estado: 'Pendiente' }
    const espia = simular(201, cita)

    const creada = await crearCita({ mascota: 'Toby', items: [{ servicioId: 4, cantidad: 1 }] })

    expect(creada).toEqual(cita)
    const opciones = espia.mock.calls[0][0]
    expect(opciones.url).toBe('/citas')
    expect(opciones.method).toBe('POST')
  })

  test('confirmar en un horario ocupado devuelve el error 409 de la regla de negocio', async () => {
    simular(409, { error: 'Ese horario ya tiene una cita confirmada. Propón otro horario.' })

    await expect(cambiarEstado(2, 'Confirmada')).rejects.toMatchObject({
      estado: 409,
      message: 'Ese horario ya tiene una cita confirmada. Propón otro horario.',
    })
  })

  test('cambiarEstado usa PATCH con el estado nuevo', async () => {
    const espia = simular(200, { id: 2, estado: 'Cancelada' })

    await cambiarEstado(2, 'Cancelada')

    const opciones = espia.mock.calls[0][0]
    expect(opciones.url).toBe('/citas/2/estado')
    expect(opciones.method).toBe('PATCH')
    expect(opciones.data).toEqual({ estado: 'Cancelada' })
  })

  test('aceptarPropuesta llama a la ruta de aceptar del dueño', async () => {
    const espia = simular(200, { id: 2, estado: 'Confirmada' })

    await aceptarPropuesta(2)

    expect(espia.mock.calls[0][0].url).toBe('/citas/2/aceptar-propuesta')
  })
})
