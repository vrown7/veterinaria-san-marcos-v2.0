// Pruebas de las reglas de las fichas clínicas (funciones puras).
import { calcularEdad, estadoVacuna, textoVencimiento } from './fichas'

describe('utils/fichas', () => {
  test('una vacuna vencida, por vencer (30 días o menos) o vigente', () => {
    expect(estadoVacuna(-1)).toBe('Vencida')
    expect(estadoVacuna(0)).toBe('Por vencer')
    expect(estadoVacuna(30)).toBe('Por vencer')
    expect(estadoVacuna(31)).toBe('Vigente')
  })

  test('el texto del aviso según los días que faltan', () => {
    expect(textoVencimiento(0)).toBe('vence hoy')
    expect(textoVencimiento(1)).toBe('vence en 1 día')
    expect(textoVencimiento(12)).toBe('vence en 12 días')
    expect(textoVencimiento(-3)).toBe('venció hace 3 días')
  })

  test('la edad en meses o años a partir del nacimiento', () => {
    const hoy = new Date('2026-12-11T12:00:00')
    expect(calcularEdad('2026-04-11', hoy)).toBe('8 meses')
    expect(calcularEdad('2021-03-10', hoy)).toBe('5 años')
    expect(calcularEdad('', hoy)).toBe('')
  })
})
