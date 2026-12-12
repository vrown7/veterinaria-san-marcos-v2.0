// Pruebas del organismo FormularioMascota: validaciones y datos que entrega al guardar.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioMascota from './FormularioMascota'

describe('organismo FormularioMascota', () => {
  test('sin datos muestra los errores y no guarda', async () => {
    const onGuardar = vi.fn()
    render(<FormularioMascota onGuardar={onGuardar} />)

    await userEvent.click(screen.getByRole('button', { name: 'Registrar mascota' }))

    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('Selecciona la especie.')).toBeInTheDocument()
    expect(screen.getByText('Selecciona el sexo.')).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()
  })

  test('al guardar entrega el peso como número', async () => {
    const onGuardar = vi.fn()
    render(<FormularioMascota onGuardar={onGuardar} />)

    await userEvent.type(screen.getByLabelText('Nombre'), 'Luna')
    await userEvent.selectOptions(screen.getByLabelText('Especie'), 'Perro')
    await userEvent.selectOptions(screen.getByLabelText('Sexo'), 'Hembra')
    await userEvent.type(screen.getByLabelText('Peso (kg)'), '12.5')
    await userEvent.click(screen.getByRole('button', { name: 'Registrar mascota' }))

    expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'Luna', especie: 'Perro', sexo: 'Hembra', peso: 12.5 }))
  })

  test('el personal debe elegir el dueño de la mascota (props)', async () => {
    const onGuardar = vi.fn()
    render(<FormularioMascota duenos={[{ id: 2, nombre: 'Ana Pérez' }]} onGuardar={onGuardar} />)

    await userEvent.click(screen.getByRole('button', { name: 'Registrar mascota' }))

    expect(screen.getByText('Selecciona el dueño de la mascota.')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Ana Pérez' })).toBeInTheDocument()
  })

  test('al editar muestra los datos actuales', () => {
    render(<FormularioMascota mascota={{ nombre: 'Toby', especie: 'Gato', sexo: 'Macho', raza: '', peso: 4 }} onGuardar={vi.fn()} />)

    expect(screen.getByLabelText('Nombre')).toHaveValue('Toby')
    expect(screen.getByLabelText('Peso (kg)')).toHaveValue(4)
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeInTheDocument()
  })
})
