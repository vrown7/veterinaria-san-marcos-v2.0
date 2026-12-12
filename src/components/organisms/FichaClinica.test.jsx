// Pruebas del organismo FichaClinica: muestra los datos de la mascota, sus vacunas con
// el estado según el vencimiento y el historial de atenciones (props).
import { render, screen, within } from '@testing-library/react'
import FichaClinica from './FichaClinica'

const historial = {
  mascota: { id: 1, nombre: 'Luna', especie: 'Perro', raza: 'Mestiza', sexo: 'Hembra', peso: 13.1, dueno: 'Ana Pérez', fechaNacimiento: null, observaciones: '' },
  vacunas: [
    { id: 1, nombre: 'Nobivac Rabies', fechaAplicacion: '2026-12-11', fechaVencimiento: '2026-12-31', diasParaVencer: 20 },
    { id: 2, nombre: 'Séxtuple', fechaAplicacion: '2025-01-10', fechaVencimiento: '2026-01-10', diasParaVencer: -335 },
  ],
  atenciones: [
    { id: 1, fecha: '2026-12-11', motivo: 'Control anual', diagnostico: 'Buen estado general', tratamiento: '', medicamentos: 'Drontal Plus', peso: 13.1, proximoControl: '2027-06-11', registradoPor: 'Rita Muñoz' },
  ],
}

describe('organismo FichaClinica', () => {
  test('muestra el estado de cada vacuna según su vencimiento', () => {
    render(<FichaClinica historial={historial} />)

    const filaRabia = screen.getByText('Nobivac Rabies').closest('tr')
    expect(within(filaRabia).getByText('Por vencer')).toBeInTheDocument()
    expect(within(filaRabia).getByText('vence en 20 días')).toBeInTheDocument()
    expect(within(screen.getByText('Séxtuple').closest('tr')).getByText('Vencida')).toBeInTheDocument()
  })

  test('muestra el historial con diagnóstico, medicamentos y próximo control', () => {
    render(<FichaClinica historial={historial} />)

    expect(screen.getByRole('heading', { name: '11-12-2026 · Control anual' })).toBeInTheDocument()
    expect(screen.getByText('Buen estado general')).toBeInTheDocument()
    expect(screen.getByText('Drontal Plus')).toBeInTheDocument()
    expect(screen.getByText('11-06-2027')).toBeInTheDocument()
  })

  test('sin atenciones ni vacunas muestra un mensaje', () => {
    render(<FichaClinica historial={{ ...historial, vacunas: [], atenciones: [] }} />)

    expect(screen.getByText('Sin vacunas registradas.')).toBeInTheDocument()
    expect(screen.getByText('Todavía no hay atenciones registradas.')).toBeInTheDocument()
  })
})
