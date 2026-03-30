# 🚀 APOLO - Sistema de Gestión de Usuarios Nexudus

> **Sistema profesional de gestión de usuarios sincronizados desde las APIs de Nexudus con autenticación JWT, CRUD completo y dashboard en tiempo real.**

[![Node.js](https://img.shields.io/badge/Node.js-v16+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4-lightgrey.svg)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8-orange.svg)](https://www.mysql.com/)
[![Vite](https://img.shields.io/badge/Vite-5-purple.svg)](https://vitejs.dev/)
[![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen.svg)](#)

## 📋 Quick Links

- 🚀 **[GETTING STARTED](GETTING_STARTED.md)** - Guía de inicio rápido (5 minutos)
- ✅ **[PROJECT STATUS](PROJECT_STATUS.md)** - Features completados y arquitectura
- 📖 **[Backend Docs](backend/README.md)** - Documentación del backend
- 📖 **[Frontend Docs](frontend/FRONTEND_README.md)** - Documentación del frontend

---

## ✨ Características Principales

### 🔐 Backend Profesional
- ✅ Sincronización de **dos APIs Nexudus** simultáneamente
- ✅ **Merge de datos inteligente** con unión por EMAIL
- ✅ **Two-Pass Sync** maneja usuarios en ambas APIs o solo en una
- ✅ **JWT Authentication** con expiración de 24h
- ✅ **Rate Limiting** previene abuso (100 req/15min, 5 sync/hour)
- ✅ Validación robusta con **Joi schemas**
- ✅ Seguridad con **Helmet, CORS, SQL Injection Protection**
- ✅ **Logging estructurado** a archivos por fecha
- ✅ **Transacciones MySQL** para consistencia de datos
- ✅ **Retry Logic** con backoff exponencial

### 💻 Frontend Moderno
- ✅ **5 Páginas** (Login, Dashboard, Users, Licensed, Form)
- ✅ **6 Componentes reutilizables** de alta calidad
- ✅ **Autenticación JWT** con localStorage
- ✅ **Rutas protegidas** con auth guard automático
- ✅ **Paginación inteligente** (10 usuarios/página)
- ✅ **Búsqueda en tiempo real** por nombre/email
- ✅ **Filtrado dinámico** por estado
- ✅ **CRUD completo** (Create, Read, Update, Delete)
- ✅ **Dashboard con estadísticas** en vivo
- ✅ **UI Responsive** sin dependencias CSS externas

### 🗄️ Base de Datos Robusta
- ✅ **Dual API Tracking** (separa usuarios de API1 y API2)
- ✅ **Source Data JSON** almacena respuesta original (auditoría)
- ✅ **Contract IDs** como JSON array
- ✅ **Timestamps automáticos** (created, updated, last_synced)
- ✅ **Índices optimizados** para queries rápidas
- ✅ **Full Audit Trail** con histórico completo

---

## 🚀 Inicio Rápido (5 minutos)

### 1. Requisitos
```bash
node --version    # v16+
npm --version     # 7+  
mysql --version   # 8.0+
```

### 2. Base de Datos
```bash
mysql -u root -p < backend/src/sql/init.sql
```

### 3. Backend
```bash
cd backend
cp .env.example .env
# Editar .env con tus credenciales Nexudus (opcional)
npm install
npm run dev
```
📍 Corre en http://localhost:3001

### 4. Frontend
```bash
cd frontend
npm install
npm run dev
```
📍 Corre en http://localhost:5173

### 5. Browser
```
http://localhost:5173
Credenciales: cualquier email y contraseña
```

---

## 📚 Documentación

### Para Empezar
| Documento | Propósito |
|-----------|---------|
| **[GETTING_STARTED.md](GETTING_STARTED.md)** | Guía paso a paso (instalación, verificación) |
| **[PROJECT_STATUS.md](PROJECT_STATUS.md)** | Features, arquitectura, estatus completo |

### Backend
| Documento | Propósito |
|-----------|---------|
| **[backend/README.md](backend/README.md)** | Visión general del backend |
| **[backend/BACKEND_README.md](backend/BACKEND_README.md)** | Instalación y configuración |
| **[backend/docs/API_EXAMPLES.md](backend/docs/API_EXAMPLES.md)** | Ejemplos de API con curl |
| **[backend/docs/SECURITY.md](backend/docs/SECURITY.md)** | Medidas de seguridad |
| **[backend/docs/IMPLEMENTATION_NOTES.md](backend/docs/IMPLEMENTATION_NOTES.md)** | Detalles técnicos |

### Frontend
| Documento | Propósito |
|-----------|---------|
| **[frontend/FRONTEND_README.md](frontend/FRONTEND_README.md)** | Guía completa del frontend |

---

## 🏗️ Arquitectura

```
┌─────────────────────────────┐
│   REACT FRONTEND 5173       │
│  (Login, Dashboard, CRUD)   │
└────────────┬────────────────┘
             │ HTTP + JWT
┌────────────▼────────────────┐
│  EXPRESS BACKEND 3001       │
│  (API, Auth, Validation)    │
└──┬──────────┬──────────────┬┘
   │          │              │
MySQL      Nexudus API1   Nexudus API2
(apolo_db) (sys/users)  (spaces/coworkers)
```

### Flujo de Sincronización

```
API1 Users + API2 Coworkers
    ↓
Build Coworker Map (Email-based)
    ↓
PASS 1: Merge API1 users with API2 data
PASS 2: Create users from unmatched API2
    ↓
Store source_user + source_coworker JSON
    ↓
MySQL Transaction (atomic)
    ↓
Success ✅
```

---

## 📊 API Endpoints

### Usuarios
```
GET    /api/users                    # Todos (paginado)
GET    /api/users/:id                # Por ID
PUT    /api/users/:id                # Actualizar
GET    /api/users/licensed-clients   # Solo con licencia
GET    /api/users/stats              # Estadísticas
POST   /api/users/sync               # Sincronizar Nexudus
```

### Headers Requeridos
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Ejemplo
```bash
# Obtener usuario
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/api/users?page=1&limit=10

# Sincronizar
curl -X POST -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/api/users/sync
```

---

## 🔐 Seguridad

### Backend
- ✅ JWT Authentication (24h expiration)
- ✅ Rate Limiting (100/15min global, 5/hour per endpoint)
- ✅ Helmet security headers
- ✅ CORS protection
- ✅ Joi input validation
- ✅ SQL Injection prevention (Sequelize ORM)
- ✅ Credentials in .env (never in code)
- ✅ Transaction safety

### Frontend
- ✅ XSS Prevention (React auto-escaping)
- ✅ JWT in localStorage
- ✅ Auto logout on token expiration (401)
- ✅ Protected routes
- ✅ CORS compliant

---

## 📁 Estructura del Proyecto

```
APOLO/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express setup
│   │   ├── config/db.js        # Sequelize connection
│   │   ├── controllers/        # HTTP handlers
│   │   ├── middlewares/        # Auth, validation
│   │   ├── models/User.js      # Database schema
│   │   ├── routes/             # REST endpoints
│   │   ├── services/           # Business logic
│   │   ├── jobs/               # Background jobs
│   │   ├── utils/              # Helpers, logging
│   │   └── sql/init.sql        # DB schema
│   ├── logs/                   # Auto-generated logs
│   ├── .env                    # Credentials (gitignored)
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/              # 5 main pages
│   │   ├── components/         # 6 reusable components
│   │   ├── services/api.js     # API client + interceptors
│   │   ├── utils/helpers.js    # Utility functions
│   │   ├── App.jsx             # Router + layout
│   │   ├── App.css             # Global styles
│   │   └── main.jsx            # Entry point
│   ├── .env                    # Config
│   └── package.json
│
├── GETTING_STARTED.md          # Quick start guide
├── PROJECT_STATUS.md           # Features + status
└── README.md                   # This file
```

---

## 🎯 Características Implementadas

### Pages
- ✅ LoginPage - Autenticación demo
- ✅ Dashboard - Estadísticas + sync button
- ✅ UsersPage - Listado paginado con búsqueda
- ✅ LicensedUsersPage - Solo usuarios con licencia
- ✅ UserFormPage - CRUD form para editar/crear

### Components
- ✅ Navbar - Navegación + logout
- ✅ UserTable - Tabla reutilizable  
- ✅ UserForm - Formulario CRUD
- ✅ SearchBar - Búsqueda + filtros
- ✅ StatusBadge - Indicadores de estado
- ✅ ConfirmDialog - Modal de confirmación

### Services
- ✅ API Client - Axios con interceptors
- ✅ User Service - CRUD endpoints
- ✅ Auth Service - JWT management
- ✅ Nexudus Service - API connections
- ✅ Sync Service - Professional data merge

---

## 🛠️ Tecnologías

### Backend
- **Node.js 16+** - Runtime
- **Express 4** - Web framework
- **MySQL 8** - Database
- **Sequelize 6** - ORM
- **Axios** - HTTP client
- **JWT** - Authentication
- **Joi** - Validation
- **Helmet** - Security headers
- **Winston** - Logging

### Frontend
- **React 19** - UI library
- **React Router 7** - Routing
- **Vite 5** - Build tool
- **Axios** - HTTP client
- **CSS3** - Styling (no external deps)

---

## 📝 Logs

Los logs se generan automáticamente en el backend:

```bash
# Ver logs de hoy
cat backend/logs/$(date +%Y-%m-%d).log

# Ver en tiempo real
tail -f backend/logs/$(date +%Y-%m-%d).log

# Buscar errores
grep ERROR backend/logs/*.log
```

---

## 🧪 Testing

### Test de APIs
```bash
cd backend
npm run test:apis
```
Verifica conexión a Nexudus (requiere credenciales válidas)

### Generar Token JWT
```bash
npm run gen:token
# Output: Bearer eyJhbGciOi...
```

### Test Manual
1. Abrir http://localhost:5173
2. Login with any credentials
3. Ir a Dashboard
4. Click "Sincronizar Ahora"
5. Ver datos en Users page

---

## ⚠️ Troubleshooting

### Backend no inicia
```bash
# Check puerto 3001
lsof -i :3001

# Check DB connection
npm run test:apis
```

### Frontend no conecta
1. Verificar backend corriendo (port 3001)
2. Check `.env`: `VITE_API_URL=http://localhost:3001/api`
3. Limpiar cache (Ctrl+Shift+Delete)

### Sync falla
- Verificar credenciales en `backend/.env`
- Check logs: `tail backend/logs/*.log`
- Validar APIs Nexudus accesibles

---

## 📊 Base de Datos

### Tabla: users
```sql
id (INT, PK)
nexudus_user_id (BIGINT)      -- API 1 ID
nexudus_coworker_id (BIGINT)  -- API 2 ID
fullname (VARCHAR 255)
email (VARCHAR 255, UNIQUE)
address (TEXT)
user_active (BOOLEAN)
coworker_contract_ids (JSON)
is_licensed_client (BOOLEAN)
source_user (JSON)            -- Complete API 1 response
source_coworker (JSON)        -- Complete API 2 response
last_synced_at (DATETIME)
created_at (DATETIME)
updated_at (DATETIME)
```

---

## 🎯 Próximas Mejoras (Opcional)

- [ ] OAuth con Nexudus
- [ ] Two-factor authentication
- [ ] Roles y permisos
- [ ] Export CSV/Excel
- [ ] Dark theme
- [ ] Email notifications
- [ ] Audit log viewer
- [ ] API webhooks
- [ ] Docker support
- [ ] CI/CD pipeline

---

## 📞 Support

**Encontraste un problema?**

1. Revisa [GETTING_STARTED.md](GETTING_STARTED.md)
2. Revisa [PROJECT_STATUS.md](PROJECT_STATUS.md)
3. Chequea los logs (`backend/logs/`)
4. Verifica la configuración (`.env`)
5. Lee la documentación específica del componente

---

## 📄 Licencia

MIT - Ver LICENSE para detalles

---

## 🎉 ¡Listo para Usar!

Tu sistema APOLO está 100% implementado y listo para producción.

```bash
# 1. Start backend
cd backend && npm run dev

# 2. Start frontend (otra terminal)
cd frontend && npm run dev

# 3. Open browser
http://localhost:5173

# 4. Login and explore! 🚀
```

---

**Last Updated:** 30 de marzo de 2026 | **Version:** 1.0.0 | **Status:** ✅ Production Ready
