# APOLO Frontend - README

## 📋 Estructura del Proyecto

```
frontend/
├── src/
│   ├── pages/              # Páginas principales
│   │   ├── LoginPage.jsx         # Página de autenticación
│   │   ├── Dashboard.jsx         # Dashboard con estadísticas
│   │   ├── UsersPage.jsx         # Listado de todos los usuarios
│   │   ├── LicensedUsersPage.jsx # Usuarios con licencia
│   │   └── UserFormPage.jsx      # Formulario para crear/editar
│   ├── components/         # Componentes reutilizables
│   │   ├── Navbar.jsx            # Barra de navegación
│   │   ├── UserTable.jsx         # Tabla de usuarios
│   │   ├── UserForm.jsx          # Formulario CRUD
│   │   ├── SearchBar.jsx         # Búsqueda y filtros
│   │   ├── StatusBadge.jsx       # Badges de estado
│   │   └── ConfirmDialog.jsx     # Modal de confirmación
│   ├── services/           # Servicios (API calls)
│   │   └── api.js                # Cliente HTTP con axios
│   ├── utils/              # Utilidades
│   ├── App.jsx             # Componente principal con rutas
│   ├── App.css             # Estilos globales
│   └── main.jsx            # Punto de entrada
└── .env                    # Variables de entorno
```

## 🚀 Quickstart

### Instalación

```bash
cd frontend
npm install
```

### Variables de Entorno

El archivo `.env` ya está configurado:

```
VITE_API_URL=http://localhost:3001/api
```

Asegúrate que el backend está corriendo en `localhost:3001`.

### Desarrollo

```bash
npm run dev
```

Abre http://localhost:5173 en tu navegador.

### Build para Producción

```bash
npm run build
```

## 🛣️ Rutas Disponibles

| Ruta | Descripción |
|------|-------------|
| `/login` | Página de inicio de sesión |
| `/dashboard` | Dashboard con estadísticas |
| `/users` | Listado de todos los usuarios |
| `/users/new` | Crear nuevo usuario |
| `/users/:id/edit` | Editar usuario existente |
| `/licensed-users` | Usuarios con licencia de cliente |

## 🔐 Autenticación

El sistema usa **JWT tokens** almacenados en `localStorage`:

- El token se guarda automáticamente al hacer login
- Se incluye en cada request del API mediante interceptor
- Si el token expira (401), se redirige a `/login`

Para testing, use cualquier email y contraseña en el login.

## 📊 Páginas Implementadas

### 1. **LoginPage** (`/login`)
- Formulario de autenticación
- Almacena token JWT en localStorage
- Demo: acepta cualquier email/contraseña

### 2. **Dashboard** (`/dashboard`)
**Muestra:**
- Total de usuarios
- Usuarios activos
- Usuarios con licencia de cliente
- Usuarios inactivos
- Botón de sincronización con Nexudus

**Acciones:**
- Sincronizar datos desde APIs Nexudus
- Navegar a listados de usuarios

### 3. **UsersPage** (`/users`)
**Muestra:**
- Tabla de todos los usuarios
- Formulario de búsqueda y filtros
- Paginación (10 usuarios por página)
- Filtro por estado (Activo/Inactivo)

**Acciones:**
- Editar usuario
- Eliminar usuario
- Crear nuevo usuario

### 4. **LicensedUsersPage** (`/licensed-users`)
**Muestra:**
- Tabla filtrada solo con usuarios que tienen licencia
- IDs de contratos de coworking
- Búsqueda

**Campos:**
- Nombre Completo
- Email
- Dirección
- Estado
- IDs de Contratos
- Licencia (all have "Con Licencia")

### 5. **UserFormPage** (`/users/new` y `/users/:id/edit`)
**Campos:**
- Nombre Completo (requerido)
- Email (requerido)
- Dirección
- Estado Activo (checkbox)
- IDs de Contratos (agregar/quitar)

**Validación:**
- Email único
- Campos requeridos
- Contratos como lista

## 🎨 Componentes Principales

### **Navbar**
- Logo APOLO
- Links a Dashboard, Usuarios, Clientes Licenciados
- Botón de Cerrar Sesión

### **UserTable**
- Render dinámico de filas
- Columnas configurables
- Botones de Editar/Eliminar
- Links a formulario de edición

### **UserForm**
- Formulario CRUD reutilizable
- Gestión de contratos (agregar/quitar)
- Estados de carga
- Validación básica

### **SearchBar**
- Búsqueda por nombre/email
- Filtro opcional por estado
- Reset de paginación

### **StatusBadge**
- Badges de color para estado activo/inactivo
- Badges para licencia (con/sin)

### **ConfirmDialog**
- Modal de confirmación
- Usado antes de eliminar
- Estados de carga

## 📡 Comunicación con Backend

### Endpoints Usados

```javascript
// Usuarios
GET  /api/users                    // Todos los usuarios (con paginación)
GET  /api/users/:id                // Usuario por ID
PUT  /api/users/:id                // Actualizar usuario
GET  /api/users/licensed-clients   // Solo usuarios con licencia
GET  /api/users/stats              // Estadísticas

// Sincronización
POST /api/users/sync               // Sincronizar con Nexudus
```

### Interceptors Automáticos

**Request:**
- Agrega automáticamente `Authorization: Bearer {token}` a cada request

**Response:**
- Si status 401 → Limpia token y redirige a /login

## 🎯 Features Implementadas

✅ Autenticación con JWT
✅ Dashboard con estadísticas
✅ Listado completo de usuarios (paginado)
✅ Filtrado por estado (activo/inactivo)
✅ Búsqueda por nombre/email
✅ Listado de usuarios con licencia
✅ Formulario CRUD para usuarios
✅ Gestión de IDs de contratos
✅ Modal de confirmación para eliminar
✅ Sincronización manual con Nexudus
✅ Responsive design
✅ UI moderna con Tailwind-like CSS

## 🔄 Flujo de Datos

```
[React Component]
       ↓
[API Service (axios)]
       ↓
[Interceptor - Agrega JWT]
       ↓
[Backend API]
       ↓
[Response]
       ↓
[Interceptor - Valida Auth]
       ↓
[State Update]
       ↓
[Render]
```

## 🛠️ Tecnologías

- **React 19** - UI Library
- **React Router 7** - Enrutamiento
- **Axios** - Cliente HTTP
- **Vite** - Build tool
- **CSS3** - Estilos (sin dependencias externas)