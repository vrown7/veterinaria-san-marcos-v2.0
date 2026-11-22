// Pruebas del servicio de usuarios. No se llama a la API real:
// se reemplaza fetch por una versión falsa (mock), como en la guía 15.
import { actualizarUsuario, iniciarSesion, listarUsuarios } from './usuarioService'
import { guardarToken } from './api'

// Respuesta falsa de fetch con el estado y el cuerpo que decide cada caso.
function respuesta(estado, cuerpo) {
  return { ok: estado >= 200 && estado < 300, status: estado, json: async () => cuerpo }
}

describe('services/usuarioService', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    sessionStorage.clear()
  })

  test('iniciarSesion envía el correo y la contraseña al login de la API', async () => {
    const espia = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, { accessToken: 'abc', tipo: 'Bearer' }))

    const sesion = await iniciarSesion('ana@gmail.com', 'ana123')

    expect(sesion.accessToken).toBe('abc')
    const [url, opciones] = espia.mock.calls[0]
    expect(url).toMatch(/\/api\/v1\/auth\/login$/)
    expect(opciones.method).toBe('POST')
    expect(JSON.parse(opciones.body)).toEqual({ correo: 'ana@gmail.com', clave: 'ana123' })
  })

  test('con credenciales incorrectas lanza el error 401 que manda el backend', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(401, { error: 'Credenciales incorrectas' }))

    await expect(iniciarSesion('ana@gmail.com', 'mala1')).rejects.toMatchObject({
      estado: 401,
      message: 'Credenciales incorrectas',
    })
  })

  test('las rutas protegidas envían el token en la cabecera Authorization', async () => {
    guardarToken('token-de-prueba')
    const espia = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, []))

    await listarUsuarios()

    expect(espia.mock.calls[0][1].headers.Authorization).toBe('Bearer token-de-prueba')
  })

  test('actualizar devuelve los mensajes por campo cuando el backend responde 400', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      respuesta(400, { error: 'Datos inválidos', detalles: { correo: 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.' } }),
    )

    await expect(actualizarUsuario(3, { correo: 'x@hotmail.com' })).rejects.toMatchObject({
      estado: 400,
      detalles: { correo: 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.' },
    })
  })
})
