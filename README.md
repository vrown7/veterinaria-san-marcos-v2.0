# Veterinaria San Marcos

Sitio web de la clínica veterinaria San Marcos (Rancagua), migrado a **React**.

- **Caso:** Forma A — Veterinaria San Marcos
- **Integrantes:** Nicolás Ortega, Martín Vásquez, Justin Galleguillos
- **Versión 1 (HTML, CSS y JS):** https://github.com/vrown7/veterinaria-san-marcos
- **Backend (API REST):** https://github.com/vrown7/veterinaria-san-marcos-backend

---

## Cómo ejecutar el proyecto

El frontend consume la API del backend con **Axios** (ver el README del backend). La dirección de la API
se configura en la variable de entorno `VITE_API_URL`, así el frontend y el backend pueden estar en el mismo
servidor o en servidores distintos.

1. Copia `.env.example` como `.env` y escribe la dirección del backend:

   ```bash
   cp .env.example .env
   # en tu computador: VITE_API_URL=http://localhost:3000/api/v1
   # en EC2:           VITE_API_URL=http://IP_PUBLICA_EC2:3000/api/v1
   ```

   El archivo `.env` no se sube a GitHub. Si cambias `VITE_API_URL`, reinicia `npm run dev`, porque Vite
   lee la variable al iniciar. La IP pública de EC2 cambia cada vez que se inicia el laboratorio.

2. Instala y ejecuta:

```bash
npm install
npm run dev                # en tu computador: http://localhost:5173
npm run dev -- --host      # en EC2: http://IP_PUBLICA_EC2:5173
```

Pruebas unitarias:

```bash
npm run test:run   # ejecuta las pruebas
npm run test:cov   # pruebas + reporte de cobertura
```

Las cuentas de usuario viven en la base de datos del backend. El administrador inicial se crea con
`npm run db:init` en el backend; los demás usuarios se crean desde Registro o desde Admin → Usuarios.

## Sesión y permisos

- **Inicio de sesión:** el formulario envía el correo y la contraseña a `POST /api/v1/auth/login`. El backend
  responde con un JWT.
- **Dónde se guarda el token:** en `sessionStorage`. Sobrevive a recargar la página y se borra al cerrar la
  pestaña, así queda menos tiempo expuesto que en `localStorage`. El riesgo es que un script malicioso en la
  página (XSS) podría leerlo; por eso no se guarda la contraseña ni datos sensibles, y el token vence en 1 hora.
- **Recargar la página:** `AuthContext` lee el token guardado y pide `GET /api/v1/auth/me` para recuperar al
  usuario. Mientras tanto, las rutas protegidas muestran "Cargando sesión".
- **Cierre de sesión:** "Salir" borra el token. También se borra solo cuando el token vence o cuando la API
  responde 401.
- **Restricciones por rol:** `RutaProtegida` manda al login si no hay sesión y al inicio (con un aviso) si el rol
  no tiene permiso. Los menús y botones se muestran según el rol. Esto solo ordena la interfaz: el backend vuelve
  a revisar el token y el rol en cada solicitud.

| Ruta | Acceso |
|---|---|
| `/`, `/servicios`, `/categorias`, `/ofertas`, `/nosotros`, `/blog`, `/contacto`, `/login`, `/registro`, `/solicitud` | Pública |
| `/mis-citas`, `/solicitud/confirmar` | Con sesión |
| `/admin`, `/admin/citas`, `/admin/servicios`, `/admin/criticos`, `/admin/perfil` | Administrador y Recepcionista |
| `/admin/usuarios`, `/admin/categorias`, `/admin/reportes`, crear y editar servicios | Solo Administrador |

---

## Tecnologías

React + Vite · React Bootstrap · React Router · Axios · Vitest + Testing Library

---

## Funcionalidades

- **Parte pública:** inicio, catálogo con buscador y filtro, categorías, detalle, ofertas, nosotros, blog,
  contacto, registro e inicio de sesión.
- **Solicitud de cita:** el dueño elige servicios ("Mi solicitud", que se arma en el navegador), inicia sesión,
  completa los datos de la mascota, la fecha y la hora, y la cita se guarda en el backend (`POST /citas`) con un
  número de solicitud. El backend calcula el total y descuenta cupos; si no quedan, muestra el aviso.
- **Mis citas:** el dueño ve solo sus citas, las cancela y acepta los cambios de horario.
- **Panel de administración:**
  - Dashboard, solicitudes y su ficha: confirmar, proponer otro horario, cancelar y (Administrador) eliminar.
    Si se intenta confirmar en un horario ya ocupado, se muestra el error 409 del backend.
  - CRUD de servicios conectado a la API (crear, editar y eliminar solo el Administrador) y servicios críticos.
  - CRUD de usuarios conectado a la API.
  - Categorías, reportes, historial y perfil siguen en el navegador (fuera del alcance de la EP3).
  - La recepcionista solo ve lo que le corresponde.
- **Carga, éxito y error:** las pantallas que llaman a la API muestran un indicador de carga, un mensaje de
  éxito y el error que responde el backend.

---

## Estructura del proyecto

```
src/
├── components/
│   ├── atoms/          Piezas mínimas: botón, campo, selector, etiquetas, precio
│   ├── molecules/      Campos de formulario, tarjetas, buscador, fila de solicitud, fecha y hora
│   ├── organisms/      Navbar, footer, listas, tablas, menú del panel y formularios
│   └── templates/      PlantillaPublica y PlantillaAdmin
├── pages/              Una página por ruta (pages/admin para el panel)
├── data/               Datos de partida (servicios, categorías, usuarios, citas, regiones, blog)
├── services/           api.js (cliente Axios de la API); usuarios, servicios y citas (API); categorías y solicitud en curso (localStorage)
├── context/            Estado compartido: servicios, sesión, solicitud y citas
├── hooks/              Lógica común de los formularios
├── routes/             RutaProtegida (sesión y rol)
├── utils/              Precios, ofertas, agenda, validaciones y filtros
└── styles/             Estilos propios (paleta de la versión 1)
```

Cada prueba (`*.test.js` / `*.test.jsx`) está al lado del archivo que prueba.

---

## Distribución del trabajo

Según el historial de commits del repositorio (`main`).

### Nicolás Ortega — Base del proyecto, catálogo y solicitud de cita (17 commits)

| Archivo | Aporte |
|---|---|
| `package.json`, `vite.config.js`, `index.html`, `main.jsx`, `setupTests.js`, `App.jsx`, `.gitignore`, `.oxlintrc.json` | Proyecto React + Vite, Bootstrap, React Router, Vitest y rutas de toda la aplicación. |
| `Boton`, `CampoTexto`, `Selector`, `EtiquetaEspecie`, `Precio`, `EtiquetaOferta` | Átomos. |
| `CampoFormulario`, `CampoSelector`, `TarjetaServicio`, `BuscadorServicios`, `FilaSolicitud`, `SelectorFechaHora`, `TarjetaBlog`, `TarjetaIntegrante` | Moléculas. |
| `Navbar`, `Footer`, `Hero`, `ListaServicios`, `DetalleSolicitud`, `FormularioSolicitudCita`, `FormularioContacto`, `PlantillaPublica` | Organismos y plantilla pública. |
| `Inicio`, `Servicios`, `Categorias`, `DetalleServicio`, `Ofertas`, `Nosotros`, `Blog`, `BlogDetalle`, `Contacto`, `Login`, `Registro` | Páginas públicas. |
| `MiSolicitud`, `ConfirmarSolicitud`, `ResultadoSolicitud` | Flujo de solicitud de cita: resumen, confirmación y resultado. |
| `almacenamiento`, `servicioService`, `solicitudService`, `citaService` | CRUD de servicios (cupos, ofertas y críticos), solicitud en curso y citas, con persistencia en localStorage. |
| `ServiciosContext`, `SolicitudContext`, `CitasContext`, `useFormulario` | Estado compartido y lógica común de formularios. |
| `precios.js`, `agenda.js`, `filtros.js` y datos en `src/data` | Ofertas, recargo de urgencia, total, agenda, filtros y datos de partida. |
| Pruebas de utils, services, átomos y moléculas; `estilos.css`; capturas | Pruebas unitarias, estilos de la marca y evidencias. |

### Martín Vásquez — Sesión, usuarios y documentación de pruebas (7 commits)

| Archivo | Aporte |
|---|---|
| `usuarioService`, `usuarios.json` | CRUD de usuarios e inicio de sesión simulado. |
| `validaciones.js` | Reglas de validación de cita, servicio, usuario y categoría. |
| `AuthContext`, `RutaProtegida`, `Salir` | Sesión por roles y protección de rutas. |
| `FormularioLogin`, `FormularioRegistro`, `Navbar` | Login, registro y menú conectados a la sesión. |
| `ListaMisCitas`, `MisCitas` | Citas del dueño de mascota y respuesta a cambios de horario. |
| `FormularioUsuario`, `AdminUsuarios`, `AdminUsuarioFormulario`, `AdminUsuarioDetalle`, `AdminPerfil` | Gestión de usuarios, historial de solicitudes y perfil. |
| `docs/documento-cobertura.md`, README | Documento de cobertura y documentación. |

### Justin Galleguillos — Panel de administración (5 commits)

| Archivo | Aporte |
|---|---|
| `PlantillaAdmin`, `MenuAdmin`, `TarjetaResumen`, `EtiquetaEstadoCita`, `TablaCitas` | Plantilla, menú y componentes del panel. |
| `AdminInicio`, `AdminCitas`, `AdminCitaDetalle` | Dashboard, solicitudes y ficha de atención. |
| `FormularioServicio`, `AdminServicios`, `AdminServicioDetalle`, `AdminServicioFormulario` | CRUD de servicios y servicios críticos. |
| `categoriaService`, `categorias.json`, `FormularioCategoria`, `AdminCategorias`, `AdminReportes` | CRUD de categorías y reportes. |

---

## Pruebas unitarias y cobertura

- 63 pruebas en 17 archivos, todas pasan (`npm run test:run`). Las de services simulan la solicitud de Axios
  con `vi.spyOn`, así no llaman a la API real.
- Cobertura con `npm run test:cov`: 60,8 % de líneas (services 80,23 %).
- Informe completo: [docs/documento-cobertura.md](docs/documento-cobertura.md)

