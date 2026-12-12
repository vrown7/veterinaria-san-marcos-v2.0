// Pruebas de reporteService con un mock de Axios (guía 15).
import { clienteApi, guardarToken } from './api'
import { itemsCriticos, reporteAtenciones } from './reporteService'

function simular(estado, cuerpo) {
  const espia = vi.spyOn(clienteApi, 'request')
  if (estado >= 200 && estado < 300) espia.mockResolvedValue({ status: estado, data: cuerpo })
  else espia.mockRejectedValue({ response: { status: estado, data: cuerpo } })
  return espia
}

describe('services/reporteService (API)', () => {
  beforeEach(() => guardarToken('token-recepcion'))
  afterEach(() => vi.restoreAllMocks())

  test('pide el reporte del período indicado', async () => {
    const espia = simular(200, { totalAtenciones: 4, pacientesNuevos: { total: 2, mascotas: [] } })

    const reporte = await reporteAtenciones('2026-12-01', '2026-12-31')

    expect(reporte.totalAtenciones).toBe(4)
    expect(espia.mock.calls[0][0].url).toBe('/reportes/atenciones?desde=2026-12-01&hasta=2026-12-31')
  })

  test('los ítems críticos los calcula el backend', async () => {
    const espia = simular(200, { servicios: [{ id: 6 }], agenda: [], umbralHorariosLibres: 4 })

    const criticos = await itemsCriticos()

    expect(criticos.servicios).toHaveLength(1)
    expect(espia.mock.calls[0][0].url).toBe('/reportes/criticos')
  })

  test('un dueño de mascota recibe 403 si pide un reporte', async () => {
    simular(403, { error: 'No tienes permiso para esta acción' })

    await expect(itemsCriticos()).rejects.toMatchObject({ estado: 403 })
  })
})
