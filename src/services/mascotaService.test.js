// Pruebas de mascotaService con un mock de Axios (guía 15): rutas, cuerpos y errores
// de las mascotas, la ficha clínica y los avisos de vacunas.
import { clienteApi, guardarToken } from './api'
import {
  avisosVacunas,
  crearMascota,
  eliminarMascota,
  listarMascotas,
  obtenerHistorial,
  registrarAtencion,
} from './mascotaService'

function simular(estado, cuerpo) {
  const espia = vi.spyOn(clienteApi, 'request')
  if (estado >= 200 && estado < 300) espia.mockResolvedValue({ status: estado, data: cuerpo })
  else espia.mockRejectedValue({ response: { status: estado, data: cuerpo } })
  return espia
}

describe('services/mascotaService (API)', () => {
  beforeEach(() => {
    sessionStorage.clear()
    guardarToken('token-de-prueba')
  })
  afterEach(() => vi.restoreAllMocks())

  test('el dueño lista sus mascotas y el personal puede filtrar por dueño', async () => {
    const espia = simular(200, [])

    await listarMascotas()
    await listarMascotas(5)

    expect(espia.mock.calls[0][0].url).toBe('/mascotas')
    expect(espia.mock.calls[1][0].url).toBe('/mascotas?usuarioId=5')
  })

  test('registra una mascota con POST y el token', async () => {
    const espia = simular(201, { id: 1, nombre: 'Luna' })

    const mascota = await crearMascota({ nombre: 'Luna', especie: 'Perro', sexo: 'Hembra' })

    expect(mascota.id).toBe(1)
    expect(espia.mock.calls[0][0]).toMatchObject({ url: '/mascotas', method: 'POST', data: { nombre: 'Luna' } })
    expect(espia.mock.calls[0][0].headers.Authorization).toBe('Bearer token-de-prueba')
  })

  test('la ficha de una mascota ajena lanza el 403 del backend', async () => {
    simular(403, { error: 'No tienes permiso para ver esta mascota' })

    await expect(obtenerHistorial(9)).rejects.toMatchObject({ estado: 403 })
  })

  test('registra una atención con sus vacunas en la ficha', async () => {
    const espia = simular(201, { mascota: { id: 1 }, atenciones: [{ id: 1 }], vacunas: [{ id: 1 }] })
    const datos = { motivo: 'Control', diagnostico: 'Sana', vacunas: [{ nombre: 'Rabia', fechaVencimiento: '2027-12-01' }] }

    const historial = await registrarAtencion(1, datos)

    expect(historial.vacunas).toHaveLength(1)
    expect(espia.mock.calls[0][0]).toMatchObject({ url: '/mascotas/1/atenciones', method: 'POST', data: datos })
  })

  test('una mascota con historial no se elimina (409)', async () => {
    simular(409, { error: 'No se puede eliminar: la mascota tiene citas o historial clínico.' })

    await expect(eliminarMascota(1)).rejects.toMatchObject({ estado: 409 })
  })

  test('pide los avisos de vacunas con los días de anticipación', async () => {
    const espia = simular(200, [{ id: 3, mascota: 'Luna', diasParaVencer: 5 }])

    const avisos = await avisosVacunas()

    expect(avisos[0].mascota).toBe('Luna')
    expect(espia.mock.calls[0][0].url).toBe('/vacunas/avisos?dias=30')
  })
})
