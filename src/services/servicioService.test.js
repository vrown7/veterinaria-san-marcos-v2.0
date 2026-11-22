// Pruebas del servicio del catálogo. Se reemplaza fetch por un mock (guía 15),
// así no se llama a la API real.
import { crearServicio, eliminarServicio, listarServicios } from './servicioService'
import { guardarToken } from './api'

function respuesta(estado, cuerpo) {
  return { ok: estado >= 200 && estado < 300, status: estado, json: async () => cuerpo }
}

describe('services/servicioService', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    sessionStorage.clear()
  })

  test('listarServicios devuelve el catálogo que entrega la API', async () => {
    const espia = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, [{ id: 1, nombre: 'Consulta general' }]))

    const servicios = await listarServicios()

    expect(servicios).toEqual([{ id: 1, nombre: 'Consulta general' }])
    expect(espia.mock.calls[0][0]).toMatch(/\/api\/v1\/servicios$/)
  })

  test('crearServicio envía los datos por POST con el token del administrador', async () => {
    guardarToken('token-admin')
    const espia = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(201, { id: 11, codigo: 'PE001' }))

    await crearServicio({ codigo: 'PE001', nombre: 'Baño y corte' })

    const [, opciones] = espia.mock.calls[0]
    expect(opciones.method).toBe('POST')
    expect(opciones.headers.Authorization).toBe('Bearer token-admin')
    expect(JSON.parse(opciones.body)).toMatchObject({ codigo: 'PE001' })
  })

  test('eliminar un servicio que está en citas devuelve el error 409 del backend', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(409, { error: 'No se puede eliminar: el servicio ya está en citas.' }))

    await expect(eliminarServicio(1)).rejects.toMatchObject({ estado: 409 })
  })

  test('si el servidor no responde, avisa que no se pudo conectar', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(listarServicios()).rejects.toThrow('No se pudo conectar con el servidor')
  })
})
