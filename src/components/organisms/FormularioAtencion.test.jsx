// Pruebas del organismo FormularioAtencion (registro clínico del personal).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioAtencion from './FormularioAtencion'

const citas = [{ id: 7, numero: 'SOL-00007', fecha: '2026-12-15', hora: '10:00', motivo: 'Vacuna anual' }]

describe('organismo FormularioAtencion', () => {
  test('con una cita inicial completa el motivo de esa cita (props)', () => {
    render(<FormularioAtencion citas={citas} citaInicial={7} onGuardar={vi.fn()} />)

    expect(screen.getByLabelText('Cita confirmada (opcional)')).toHaveValue('7')
    expect(screen.getByLabelText('Motivo')).toHaveValue('Vacuna anual')
  })

  test('si se escribe una vacuna exige su vencimiento', async () => {
    const onGuardar = vi.fn()
    render(<FormularioAtencion citas={citas} onGuardar={onGuardar} />)

    await userEvent.type(screen.getByLabelText('Motivo'), 'Control')
    await userEvent.type(screen.getByLabelText('Diagnóstico'), 'Sana')
    await userEvent.type(screen.getByLabelText('Nombre'), 'Rabia')
    await userEvent.click(screen.getByRole('button', { name: 'Registrar atención' }))

    expect(screen.getByText('El vencimiento debe ser posterior a la atención.')).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()
  })

  test('entrega la atención con la cita, el peso y la vacuna', async () => {
    const onGuardar = vi.fn()
    render(<FormularioAtencion citas={citas} citaInicial={7} onGuardar={onGuardar} />)

    await userEvent.type(screen.getByLabelText('Diagnóstico'), 'Buen estado general')
    await userEvent.type(screen.getByLabelText('Peso (kg)'), '13')
    await userEvent.type(screen.getByLabelText('Nombre'), 'Nobivac Rabies')
    await userEvent.type(screen.getByLabelText('Vence'), '2030-12-01')
    await userEvent.click(screen.getByRole('button', { name: 'Registrar atención' }))

    expect(onGuardar).toHaveBeenCalledWith(
      expect.objectContaining({
        citaId: 7,
        motivo: 'Vacuna anual',
        diagnostico: 'Buen estado general',
        peso: 13,
        vacunas: [{ nombre: 'Nobivac Rabies', fechaVencimiento: '2030-12-01' }],
      }),
    )
  })
})
