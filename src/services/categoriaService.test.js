// Pruebas de categoriaService: se reemplaza la solicitud de Axios por un mock (guía 15)
// para comprobar qué envía cada función a la API, sin llamar al backend real.
import { clienteApi, guardarToken } from './api'
import { actualizarCategoria, crearCategoria, eliminarCategoria, listarCategorias } from './categoriaService'

// Simula la respuesta de Axios: con 2xx resuelve; con 4xx o 5xx rechaza
// con error.response, igual que hace Axios.
function simular(estado, cuerpo) {
  const espia = vi.spyOn(clienteApi, 'request')
  if (estado >= 200 && estado < 300) espia.mockResolvedValue({ status: estado, data: cuerpo })
  else espia.mockRejectedValue({ response: { status: estado, data: cuerpo } })
  return espia
}

describe('services/categoriaService (API)', () => {
  beforeEach(() => sessionStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  test('lista las categorías con GET /categorias', async () => {
    const espia = simular(200, [{ id: 1, nombre: 'Consultas', totalServicios: 5 }])

    const lista = await listarCategorias()

    expect(lista[0].nombre).toBe('Consultas')
    expect(espia.mock.calls[0][0].url).toBe('/categorias')
    expect(espia.mock.calls[0][0].method).toBe('GET')
  })

  test('crea y edita enviando el token del Administrador', async () => {
    guardarToken('token-admin')
    const espia = simular(201, { id: 7, nombre: 'Peluquería' })

    await crearCategoria({ nombre: 'Peluquería', descripcion: 'Baño y corte' })
    await actualizarCategoria(7, { descripcion: 'Baño, corte y peinado' })

    const [crear, editar] = espia.mock.calls.map((llamada) => llamada[0])
    expect(crear).toMatchObject({ url: '/categorias', method: 'POST', data: { nombre: 'Peluquería' } })
    expect(crear.headers.Authorization).toBe('Bearer token-admin')
    expect(editar).toMatchObject({ url: '/categorias/7', method: 'PUT' })
  })

  test('si la categoría tiene servicios, eliminar lanza el 409 del backend', async () => {
    simular(409, { error: 'No se puede eliminar: la categoría tiene servicios.' })

    await expect(eliminarCategoria(1)).rejects.toMatchObject({
      estado: 409,
      message: 'No se puede eliminar: la categoría tiene servicios.',
    })
  })
})
