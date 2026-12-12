// Pruebas del organismo MapaClinica: mapa interactivo e indicaciones para llegar.
import { render, screen } from '@testing-library/react'
import MapaClinica from './MapaClinica'

describe('organismo MapaClinica', () => {
  test('muestra el mapa de la clínica en Rancagua', () => {
    render(<MapaClinica />)

    const mapa = screen.getByTitle('Mapa de la Veterinaria San Marcos en Rancagua')
    expect(mapa).toHaveAttribute('src', expect.stringContaining('openstreetmap.org'))
    expect(screen.getByText(/Av. Libertador Bernardo O'Higgins 1234, Rancagua/)).toBeInTheDocument()
  })

  test('las indicaciones se abren desde la ubicación actual en otra pestaña', () => {
    render(<MapaClinica />)

    const enlace = screen.getByRole('link', { name: 'Cómo llegar desde mi ubicación' })
    expect(enlace).toHaveAttribute('href', expect.stringContaining('/maps/dir/?api=1&destination='))
    expect(enlace).toHaveAttribute('target', '_blank')
  })
})
