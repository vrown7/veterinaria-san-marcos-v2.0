// Pruebas del servicio del catálogo. Se reemplaza la solicitud de Axios por un mock (guía 15),
// así no se llama a la API real.
import { crearServicio, eliminarServicio, listarServicios } from './servicioService'
import { clienteApi, guardarToken } from './api'

// Simula la respuesta de Axios: con 2xx resuelve; con 4xx o 5xx rechaza
// con error.response, igual que hace Axios.
function simular(estado, cuerpo) {
  const espia = vi.spyOn(clienteApi, 'request')
  if (estado >= 200 && estado < 300) espia.mockResolvedValue({ status: estado, data: cuerpo })
  else espia.mockRejectedValue({ response: { status: estado, data: cuerpo } })
  return espia
}

describe('services/servicioService', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    sessionStorage.clear()
  })

  test('listarServicios devuelve el catálogo que entrega la API', async () => {
    const espia = simular(200, [{ id: 1, nombre: 'Consulta general' }])

    const servicios = await listarServicios()

    expect(servicios).toEqual([{ id: 1, nombre: 'Consulta general' }])
    expect(espia.mock.calls[0][0].url).toBe('/servicios')
  })

  test('crearServicio envía los datos por POST con el token del administrador', async () => {
    guardarToken('token-admin')
    const espia = simular(201, { id: 11, codigo: 'PE001' })

    await crearServicio({ codigo: 'PE001', nombre: 'Baño y corte' })

    const opciones = espia.mock.calls[0][0]
    expect(opciones.method).toBe('POST')
    expect(opciones.headers.Authorization).toBe('Bearer token-admin')
    expect(opciones.data).toMatchObject({ codigo: 'PE001' })
  })

  test('eliminar un servicio que está en citas devuelve el error 409 del backend', async () => {
    simular(409, { error: 'No se puede eliminar: el servicio ya está en citas.' })

    await expect(eliminarServicio(1)).rejects.toMatchObject({ estado: 409 })
  })

  test('si el servidor no responde, avisa que no se pudo conectar', async () => {
    vi.spyOn(clienteApi, 'request').mockRejectedValue(new Error('Network Error'))

    await expect(listarServicios()).rejects.toThrow('No se pudo conectar con el servidor')
  })
})
