# Veterinaria San Marcos

Sistema web de la clínica veterinaria San Marcos (Rancagua): sitio público, solicitud de citas, mascotas con
ficha clínica y vacunas, y panel de administración. Frontend en **React** que consume la API REST del backend.

- **Caso:** Forma A — Veterinaria San Marcos
- **Equipo N°7 · Sección 003D:** Nicolás Ortega Trujillo, Martín Vásquez Hurtado, Justin Galleguillos Cerda
- **Backend (API REST, Node.js + Express + PostgreSQL):** https://github.com/vrown7/veterinaria-san-marcos-backend
- **Documentación del proyecto (Drive):** https://drive.google.com/drive/folders/1f7Mo_L7dXTzDSuxGKJQnbMqt2qrMnbI8?usp=sharing
- **Video de presentación EFT:** _enlace directo al MP4 (se agrega al subir el video a la carpeta "Presentación EFT")_
- **Versión 1 (HTML, CSS y JS):** https://github.com/vrown7/veterinaria-san-marcos

La carpeta de Drive contiene el ERS, el manual de usuario, el documento de cobertura del testing, los diagramas
y el video. La documentación de la API es Swagger, en el backend (`/api/docs`).

---

## Cómo ejecutar el proyecto

El frontend consume la API del backend con **Axios** (ver el README del backend). La dirección de la API se
configura en la variable de entorno `VITE_API_URL`, así el frontend y el backend pueden estar en el mismo servidor
o en servidores distintos.

1. Copia `.env.example` como `.env` y escribe la dirección del backend:

   ```bash
   cp .env.example .env
   # en tu computador: VITE_API_URL=http://localhost:3000/api/v1
   # en EC2:           VITE_API_URL=http://IP_PUBLICA_EC2:3000/api/v1
   ```

   El archivo `.env` no se sube a GitHub. Si cambias `VITE_API_URL`, reinicia `npm run dev`, porque Vite lee la
   variable al iniciar.

2. Instala y ejecuta:

   ```bash
   npm install
   npm run dev                # en tu computador: http://localhost:5173
   npm run dev -- --host      # en EC2: http://IP_PUBLICA_EC2:5173
   ```

**Cómo obtener `IP_PUBLICA_EC2`:** en la consola de AWS, EC2 → Instancias → `lab-backend` → "Dirección IPv4
pública". Cambia cada vez que se inicia el laboratorio de AWS Academy, por eso no se deja fija en el código.

Pruebas unitarias:

```bash
npm run test:run   # ejecuta las pruebas
npm run test:cov   # pruebas + reporte de cobertura (coverage/index.html)
```

Las cuentas viven en la base de datos del backend. El administrador inicial se crea con `npm run db:init` en el
backend; los dueños se registran en "Crear cuenta" y el personal se crea desde Admin → Usuarios.

---

## Sesión y permisos

- **Inicio de sesión:** el formulario envía el correo y la contraseña a `POST /api/v1/auth/login`. El backend
  compara la contraseña con su hash **bcrypt** y responde con un **JWT** firmado con **HS256** que vence en 1 hora.
- **Dónde se guarda el token:** en `sessionStorage`. Sobrevive a recargar la página y se borra al cerrar la
  pestaña. El riesgo es que un script malicioso (XSS) podría leerlo; por eso no se guarda la contraseña y el token
  vence en 1 hora.
- **Recargar la página:** `AuthContext` lee el token guardado y pide `GET /api/v1/auth/me` para recuperar al
  usuario. Un temporizador cierra la sesión cuando el token vence.
- **Cómo se verifica el token:** en cada solicitud protegida el middleware `autenticar` del backend comprueba la
  firma, el vencimiento, el emisor y el destinatario, y vuelve a leer el usuario y su rol desde la base.
- **Restricciones por rol:** `RutaProtegida` manda al login si no hay sesión y al inicio (con un aviso) si el rol no
  tiene permiso. Los menús y botones se muestran según el rol. El backend vuelve a revisar el token y el rol
  (401 y 403) en cada solicitud.

| Ruta | Acceso |
|---|---|
| `/`, `/servicios`, `/categorias`, `/ofertas`, `/nosotros`, `/blog`, `/contacto`, `/login`, `/registro`, `/solicitud` | Pública |
| `/solicitud/confirmar`, `/solicitud/resultado`, `/mis-citas`, `/mis-citas/:id`, `/mis-mascotas`, `/mis-mascotas/:id`, `/perfil` | Con sesión |
| `/admin`, `/admin/citas`, `/admin/pacientes`, `/admin/servicios`, `/admin/criticos`, `/admin/reportes` | Administrador y Recepcionista |
| `/admin/usuarios`, `/admin/categorias`, crear y editar servicios | Solo Administrador |

---

## Tecnologías

React 19 + Vite · React Bootstrap · React Router · Axios · Vitest + Testing Library

---

## Funcionalidades

- **Parte pública:** inicio, catálogo con buscador y filtro por categoría, categorías (desde la API), detalle,
  ofertas, nosotros, blog, contacto con **mapa interactivo** de la clínica en Rancagua e indicaciones desde la
  ubicación actual, registro e inicio de sesión.
- **Mis mascotas (dueño):** registrar y editar mascotas, ver su **ficha clínica** (atenciones y vacunas) y los
  **avisos de vacunas** que vencen en los próximos 30 días.
- **Solicitud de cita:** el dueño elige servicios ("Mi solicitud", guardada en `sessionStorage` solo hasta
  confirmar), elige una de sus mascotas, el motivo, la fecha y la hora (los horarios ya confirmados aparecen
  ocupados). La cita se guarda en el backend (`POST /citas`), que calcula el total y descuenta cupos.
- **Mis citas y comprobante:** el dueño ve sus citas, las cancela, acepta cambios de horario y abre el
  **comprobante** de cada una (se puede imprimir).
- **Mi perfil:** cualquier usuario ve y edita sus datos (sin cambiar su rol).
- **Panel de administración:**
  - Inicio con resumen: solicitudes pendientes, vacunas por vencer, servicios críticos y usuarios.
  - **Agenda de citas** por día y estado; ficha de la solicitud para confirmar, proponer otro horario, cancelar y
    (Administrador) eliminar. Confirmar un horario ocupado muestra el **409** del backend.
  - **Pacientes y fichas:** buscar pacientes, crear fichas y **registrar la atención** (diagnóstico, tratamiento,
    medicamentos, peso, próximo control y vacuna). La cita queda "Atendida". Pensado también para tablet.
  - **Ítems críticos** y **reportes** de atenciones por período y pacientes nuevos, calculados en el backend.
  - CRUD de servicios, **categorías** y usuarios (estos dos solo el Administrador), con el historial de citas y
    las mascotas de cada usuario.
- **Carga, éxito y error:** las pantallas muestran un indicador de carga, el mensaje de éxito y el error que
  responde el backend, y se actualizan sin recargar.

---

## Estructura del proyecto

| Carpeta | Contenido |
|---|---|
| `components/atoms` | Botón, campo, selector, etiquetas (especie, estado, oferta, vacuna), precio, cargando. |
| `components/molecules` | Campos de formulario, tarjetas, buscador, fila de solicitud, fecha y hora con horarios ocupados. |
| `components/organisms` | Navbar, footer, formularios (login, registro, cita, mascota, atención, usuario, servicio, categoría), ficha clínica, avisos de vacunas, mapa, tablas y menú del panel. |
| `components/templates` | `PlantillaPublica` y `PlantillaAdmin`. |
| `pages` | Una página por ruta (`pages/admin` para el panel). |
| `services` | `api.js` (cliente Axios con `VITE_API_URL` y el token) y un service por recurso: `usuarioService`, `servicioService`, `categoriaService`, `citaService`, `mascotaService`, `reporteService`. Todos consumen la API. `solicitudService` guarda la solicitud en curso en `sessionStorage` hasta confirmarla. |
| `context` | Estado compartido: sesión, servicios y categorías, solicitud en curso y citas. |
| `hooks` | `useFormulario`: lógica común de los formularios. |
| `routes` | `RutaProtegida` (sesión y rol). |
| `utils` | Precios, agenda, fichas (estado de vacunas y edad), validaciones y filtros. |
| `data` | Contenido fijo del sitio: regiones y comunas, blog y equipo. |

Cada prueba (`*.test.js` / `*.test.jsx`) está al lado del archivo que prueba.

---

## Flujo completo (de React a la base de datos)

Ejemplo: registrar la atención de una cita.

1. `AdminPaciente` → `FormularioAtencion` valida los campos y llama a `mascotaService.registrarAtencion`.
2. `pedir()` en `api.js` envía `POST /api/v1/mascotas/{id}/atenciones` con Axios y el header `Authorization: Bearer`.
3. Backend: `autenticar` revisa el JWT, `permitirRoles` deja pasar solo al personal, `mascotas.service` valida,
   y en una transacción guarda la atención y la vacuna y deja la cita "Atendida" (tablas `atenciones`, `vacunas`,
   `citas` en PostgreSQL).
4. La API responde 201 con el historial actualizado y la pantalla lo muestra sin recargar; si algo falla, muestra el
   400, 403 o 409.

---

## Distribución del trabajo

### Examen Final Transversal

| Integrante | Aporte |
|---|---|
| Nicolás Ortega | Categorías desde la API, solicitud en curso en `sessionStorage`, cita con mascota, motivo y horarios ocupados, pruebas de esos services y validaciones, README y documento de cobertura. |
| Martín Vásquez | Mis mascotas, ficha clínica, registro de atención, avisos de vacunas, pacientes del panel y sus pruebas. |
| Justin Galleguillos | Reportes, ítems críticos, agenda del día, historial por usuario, mapa, perfil, comprobante y rutas nuevas. |

### Evaluaciones anteriores

- **Nicolás Ortega:** base del proyecto React + Vite, átomos, moléculas, páginas públicas, flujo de solicitud,
  services y contextos, conexión con la API y Axios (EP3).
- **Martín Vásquez:** sesión y roles, `RutaProtegida`, login y registro, Mis citas, gestión de usuarios y
  documento de cobertura (EP2); pruebas con mock de Axios (EP3).
- **Justin Galleguillos:** plantilla y menú del panel, dashboard, solicitudes, CRUD de servicios, categorías y
  reportes (EP2).

---

## Pruebas unitarias y cobertura

- **100 pruebas en 25 archivos**, todas pasan (`npm run test:run`). Las de services simulan la solicitud de Axios
  con `vi.spyOn`, así no llaman a la API real.
- Cobertura con `npm run test:cov`: **65,6 % de líneas** (routes 100 %, átomos 92 %, utils 81 %, services 78 %).
- Informe completo: [docs/documento-cobertura.md](docs/documento-cobertura.md)
