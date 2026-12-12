// Pruebas del organismo AvisosVacunas (el aviso de vencimiento que ve el dueño).
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AvisosVacunas from './AvisosVacunas'

const avisos = [{ id: 1, mascotaId: 1, mascota: 'Luna', dueno: 'Ana Pérez', nombre: 'Rabia', fechaVencimiento: '2026-12-20', diasParaVencer: 9 }]

describe('organismo AvisosVacunas', () => {
  test('sin avisos no muestra nada', () => {
    const { container } = render(<AvisosVacunas avisos={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  test('muestra la vacuna que vence y el enlace a la ficha', () => {
    render(
      <MemoryRouter>
        <AvisosVacunas avisos={avisos} rutaFicha={(id) => `/mis-mascotas/${id}`} />
      </MemoryRouter>,
    )

    expect(screen.getByText(/Rabia vence en 9 días \(20-12-2026\)/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver ficha' })).toHaveAttribute('href', '/mis-mascotas/1')
  })
})
