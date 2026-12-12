# Documento de cobertura del testing

**Proyecto:** Veterinaria San Marcos (React) · **Asignatura:** DSY1104 Desarrollo Fullstack II · **Evaluación:** Examen Final Transversal
**Equipo N°7:** Nicolás Ortega Trujillo, Martín Vásquez Hurtado, Justin Galleguillos Cerda

La versión en Word está en la carpeta de Drive del proyecto.

## 1. Herramientas

Vitest 5, @testing-library/react 16, @testing-library/user-event 14, @testing-library/jest-dom 7, jsdom 29 y
@vitest/coverage-v8 5. Configuración en `vite.config.js`: `environment: 'jsdom'`, `globals: true`,
`setupFiles: './src/setupTests.js'` y cobertura de `utils`, `components`, `services`, `hooks` y `routes` (guía 15).
Los services se prueban con un mock de Axios (`vi.spyOn(clienteApi, 'request')`): no llaman a la API real y
permiten probar los errores 400, 401, 403 y 409.

## 2. Comandos

```bash
npm run test:run   # ejecuta todas las pruebas una vez
npm run test:cov   # pruebas + reporte de cobertura (coverage/index.html)
```

## 3. Suites

| Archivo | Pruebas |
|---|---|
| `components/atoms/Boton.test.jsx` | 1 |
| `components/atoms/EtiquetaEstadoCita.test.jsx` | 5 |
| `components/molecules/BuscadorServicios.test.jsx` | 1 |
| `components/molecules/TarjetaServicio.test.jsx` | 4 |
| `components/organisms/AvisosVacunas.test.jsx` | 2 |
| `components/organisms/DetalleSolicitud.test.jsx` | 2 |
| `components/organisms/FichaClinica.test.jsx` | 3 |
| `components/organisms/FormularioAtencion.test.jsx` | 3 |
| `components/organisms/FormularioLogin.test.jsx` | 3 |
| `components/organisms/FormularioMascota.test.jsx` | 4 |
| `components/organisms/FormularioSolicitudCita.test.jsx` | 4 |
| `components/organisms/MapaClinica.test.jsx` | 2 |
| `routes/RutaProtegida.test.jsx` | 4 |
| `services/categoriaService.test.js` | 3 |
| `services/citaService.test.js` | 5 |
| `services/mascotaService.test.js` | 6 |
| `services/reporteService.test.js` | 3 |
| `services/servicioService.test.js` | 4 |
| `services/solicitudService.test.js` | 5 |
| `services/usuarioService.test.js` | 4 |
| `utils/agenda.test.js` | 3 |
| `utils/fichas.test.js` | 3 |
| `utils/filtros.test.js` | 2 |
| `utils/precios.test.js` | 9 |
| `utils/validaciones.test.js` | 15 |

**Resultado:** 25 archivos, **100 pruebas, todas pasan**.

![Salida de npm run test:cov](capturas/vitest-eft.png)

## 4. Cobertura

![Reporte de cobertura](capturas/cobertura-eft.png)

| Carpeta | Sentencias | Ramas | Funciones | Líneas |
|---|---|---|---|---|
| **Todo lo medido** | 64,32 % | 58,15 % | 65,15 % | **65,62 %** |
| components/atoms | 92 % | 81,81 % | 90 % | 92 % |
| components/molecules | 78,04 % | 65,71 % | 64,70 % | 80 % |
| components/organisms | 42,07 % | 45,24 % | 43,47 % | 41,37 % |
| hooks | 80,95 % | 50 % | 85,71 % | 89,47 % |
| routes | 100 % | 100 % | 100 % | 100 % |
| services | 78,88 % | 84,21 % | 71,69 % | 77,77 % |
| utils | 76,85 % | 61,96 % | 87,17 % | 81,25 % |

| Evolución | EP2 | EP3 | EFT |
|---|---|---|---|
| Archivos de prueba | 17 | 17 | 25 |
| Pruebas | 66 | 63 | 100 |
| Cobertura de líneas | 65,34 % | 60,8 % | 65,62 % |

## 5. Análisis

- **Bien cubierto:** reglas del negocio (`utils`), comunicación con la API (`services`), permisos de las rutas
  (`routes`) y los módulos del examen (mascota, atención, ficha clínica, avisos, disponibilidad y mapa).
- **Falta:** organismos que solo muestran datos o reutilizan validaciones ya probadas (Navbar, Footer, MenuAdmin,
  TablaCitas, ListaMisCitas y los formularios de registro, usuario, servicio, categoría y contacto) y las
  plantillas. Las páginas no se miden con Vitest: se probaron de extremo a extremo en el navegador.
- **Siguiente paso:** pruebas de TablaCitas, ListaMisCitas y los formularios de usuario y servicio.

## 6. Integración y extremo a extremo

- **API:** 50 comprobaciones de los endpoints nuevos con cada rol (categorías, mascotas, citas, horario ocupado,
  atención con vacuna, avisos, reportes e ítems críticos). Todas con el código esperado.
- **Navegador:** 25 pasos desde la interfaz por rol, sin editar datos a mano, en 360, 768, 1024 y 1280 px. Sin
  errores en la consola.
