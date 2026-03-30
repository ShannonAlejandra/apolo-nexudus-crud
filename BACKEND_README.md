# APOLO Backend - Documentación Técnica

## 📋 Descripción

Backend profesional y seguro para gestionar usuarios sincronizados desde las APIs de Nexudus Spaces. Incluye:

- ✅ Autenticación a APIs Nexudus con credenciales seguras
- ✅ Sincronización automática de usuarios y licencias de cliente
- ✅ Base de datos MySQL con Sequelize ORM
- ✅ API RESTful con CRUD de usuarios
- ✅ Autenticación JWT para operaciones sensibles
- ✅ Rate limiting y validación de datos
- ✅ Manejo robusto de errores y reintentos automáticos
- ✅ Logging detallado de operaciones

---

## 🔧 Requisitos

- **Node.js** >= 14.x
- **MySQL** >= 5.7
- **npm** o **yarn**

---

## 📦 Instalación

### 1. Instalar dependencias
```bash
cd backend
npm install
```

### 2. Configurar variables de entorno

Edita el archivo `.env`:

```env
# SERVIDOR
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# BASE DE DATOS
DB_HOST=localhost
DB_PORT=3306
DB_NAME=nexudus_bd          # ← Cambiar a nombre de tu BD
DB_USER=root              # ← Cambiar a tu usuario MySQL
DB_PASSWORD=   # ← Cambiar a tu contraseña

# APIs NEXUDUS (YA CONFIGURADAS)
NEXUDUS_API_BASE_URL=https://spaces.nexudus.com/api
NEXUDUS_USERNAME=admin@apolo.gt
NEXUDUS_PASSWORD=Temporal2025$

# SEGURIDAD
JWT_SECRET=TU_CLAVE_SECRETA_LARGO_Y_SEGURO_AQUI

# RATE LIMITING
RATE_LIMIT_WINDOW_MS=900000    # 15 minutos
RATE_LIMIT_MAX_REQUESTS=100    # máximo 100 requests

# SINCRONIZACIÓN
SYNC_INTERVAL_HOURS=24          # Sincronizar cada 24 horas
```

### 3. Crear la base de datos MySQL

```bash
# Acceder a MySQL
mysql -u root -p

# Crear base de datos
CREATE DATABASE apolo_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

---

## 🚀 Uso

### Desarrollo
```bash
npm run dev
```

El servidor iniciará en `http://localhost:3001`

### Producción
```bash
npm start
```

---

## ✅ Testing y Validación

### 1. Verificar conexión al servidor
```bash
curl http://localhost:3001/api/health
```

**Respuesta esperada:**
```json
{
  "ok": true,
  "message": "Servidor activo",
  "database": "connected",
  "timestamp": "2026-03-30T..."
}
```

### 2. Verificar conexión a MySQL
```bash
curl http://localhost:3001/api/db-test
```

### 3. Verificar conexión a APIs Nexudus
```bash
curl http://localhost:3001/api/nexudus-test
```

### 4. Test completo de APIs (script)
```bash
node src/utils/testApis.js
```

---

## 📡 Endpoints de la API

### Autenticación

**Para endpoints sensibles (como `/sync`), necesitas un JWT token en el header:**

```bash
Authorization: Bearer <tu_jwt_token>
```

---

### Usuarios - Lectura

#### GET `/api/users`
Obtiene todos los usuarios con paginación.

**Parámetros query:**
- `page` (default: 1)
- `limit` (default: 20, máximo: 100)
- `search` - Buscar por nombre o email
- `active` - Filtrar por estado (true/false)

**Ejemplo:**
```bash
curl "http://localhost:3001/api/users?page=1&limit=20&active=true"
```

**Respuesta:**
```json
{
  "ok": true,
  "data": [
    {
      "id": 1,
      "nexudusId": 123,
      "fullName": "Juan Pérez",
      "email": "juan@example.com",
      "address": "Calle Principal 123",
      "userActive": true,
      "isLicensedClient": true,
      "coworkerContractIds": [1, 2],
      "lastSyncedAt": "2026-03-30T...",
      "createdAt": "2026-03-30T...",
      "updatedAt": "2026-03-30T..."
    }
  ],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 20,
    "pages": 8
  }
}
```

---

#### GET `/api/users/licensed-clients`
Obtiene solo usuarios con licencia de cliente (tienen CoworkerContractIds).

**Parámetros:** Igual a `/users`

**Ejemplo:**
```bash
curl "http://localhost:3001/api/users/licensed-clients?page=1&limit=20"
```

---

#### GET `/api/users/:id`
Obtiene un usuario específico por ID.

**Ejemplo:**
```bash
curl http://localhost:3001/api/users/1
```

---

#### GET `/api/users/stats`
Obtiene estadísticas de usuarios.

**Ejemplo:**
```bash
curl http://localhost:3001/api/users/stats
```

**Respuesta:**
```json
{
  "ok": true,
  "data": {
    "totalUsers": 150,
    "activeUsers": 145,
    "inactiveUsers": 5,
    "licensedClients": 82,
    "nonLicensedUsers": 68
  }
}
```

---

### Usuarios - Modificación

#### PUT `/api/users/:id`
Actualiza datos de un usuario.

⚠️ **Usa un token JWT válido en el header**

**Body (JSON):**
```json
{
  "fullName": "Juan Pérez González",
  "email": "juan.perez@example.com",
  "address": "Nueva dirección 456",
  "userActive": true
}
```

**Campos permitidos:**
- `fullName` - String, mínimo 3 caracteres
- `email` - Email válido
- `address` - String, máximo 500 caracteres
- `userActive` - Boolean

**Ejemplo:**
```bash
curl -X PUT http://localhost:3001/api/users/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer tu_token_aqui" \
  -d '{"fullName": "Nuevo Nombre"}'
```

---

### Sincronización

#### POST `/api/users/sync`
⚠️ **ENDPOINT SENSIBLE** - Requiere autenticación JWT

Sincroniza todos los usuarios desde las APIs Nexudus.

**Nota:** Está limitado a 5 sincronizaciones por hora.

**Ejemplo:**
```bash
curl -X POST http://localhost:3001/api/users/sync \
  -H "Authorization: Bearer tu_token_aqui"
```

**Respuesta:**
```json
{
  "ok": true,
  "message": "Sincronización completada",
  "data": {
    "success": true,
    "timestamp": "2026-03-30T...",
    "summary": {
      "totalProcessed": 150,
      "created": 0,
      "updated": 5,
      "errors": 0
    }
  }
}
```

---

## 🔐 Seguridad Implementada

### 1. **Helmet.js**
- Headers HTTP seguros
- Prevención de clickjacking
- Desabilitar cache de datos sensibles

### 2. **Rate Limiting**
- Límite global: 100 requests por 15 minutos
- Límite en sync: 5 sincronizaciones por hora
- Personalizable en `.env`

### 3. **CORS**
- Solo acepta solicitudes desde el frontend autorizado
- Métodos permitidos configurables

### 4. **JWT**
- Autenticación para operaciones sensibles
- Tokens con expiración

### 5. **Validación de Datos**
- Usando Joi.js
- Validación de tipos, longitudes, formatos
- Email validados

### 6. **SQL Injection Prevention**
- Usando Sequelize ORM con parametrización
- No se concatenan valores en queries

### 7. **Credenciales Protegidas**
- Las credenciales de Nexudus se almacenan en `.env`
- `.env` está en `.gitignore`

### 8. **Manejo de Errores Seguro**
- No se exponen detalles internos
- Mensajes genéricos al cliente
- Logs detallados en servidor

### 9. **Reintentos Inteligentes**
- Reintentos automáticos en errores de conexión
- Solo enteros de errores retryables
- Espera exponencial entre reintentos

---

## 📊 Estructura de Base de Datos

### Tabla: `users`

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nexudusId INT UNIQUE NOT NULL,
  fullName VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  address TEXT NULL,
  userActive BOOLEAN DEFAULT true,
  coworkerContractIds JSON NULL,
  isLicensedClient BOOLEAN DEFAULT false,
  lastSyncedAt DATETIME NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_nexudusId (nexudusId),
  INDEX idx_email (email),
  INDEX idx_isLicensedClient (isLicensedClient),
  INDEX idx_userActive (userActive)
);
```

---

## 🔄 Sincronización Automática

El sistema sincroniza usuarios automáticamente cada 24 horas (configurable).

**Proceso:**
1. Conectar a API 1 (sys/users) → Obtener todos los usuarios
2. Conectar a API 2 (spaces/coworkers) → Obtener licencias
3. Mapear CoworkerContractIds a usuarios
4. Guardar/actualizar en BD (transacción atómica)

**Logs:**
Ver archivo `logs/YYYY-MM-DD.log`

---

## 🐛 Troubleshooting

### Error: "Cannot find module 'dotenv'"
```bash
npm install
```

### Error: "Connection timeout" a MySQL
- Verifica que MySQL está corriendo
- Verifica credenciales en `.env`
- Verifica que la BD existe

### Error: "ENOTFOUND spaces.nexudus.com"
- Verifica conexión a internet
- Verifica que la URL es correcta
- Comprueba firewalls

### Error: "Invalid credentials"
- Verifica usuario/contraseña en `.env`
- Asegúrate que son las credenciales correctas

### Sincronización no inicia
- Verifica que NODE_ENV no es 'production'
- Comprueba logs en `logs/`
- Ejecuta `node src/utils/testApis.js`

---

## 📝 Scripts Disponibles

```bash
npm run dev         # Inicia servidor en modo desarrollo con nodemon
npm start           # Inicia servidor en modo producción
npm test            # Ejecutar tests (próximamente)
```

---

## 🏗️ Estructura del Proyecto

```
backend/
├── src/
│   ├── app.js                 # Configuración principal de Express
│   ├── config/
│   │   └── db.js              # Configuración de Sequelize
│   ├── controllers/
│   │   └── userController.js  # Lógica de usuarios
│   ├── models/
│   │   └── User.js            # Modelo de usuario
│   ├── services/
│   │   ├── nexudusService.js  # Conexión a APIs Nexudus
│   │   └── userSyncService.js # Lógica de sincronización
│   ├── routes/
│   │   └── userRoutes.js      # Definición de rutas
│   ├── middlewares/
│   │   ├── auth.js            # JWT y autenticación
│   │   └── validation.js      # Validación con Joi
│   ├── jobs/
│   │   └── syncJob.js         # Job de sincronización automática
│   └── utils/
│       ├── logger.js          # Sistema de logging
│       └── testApis.js        # Script de prueba
├── logs/                      # Logs generados automáticamente
├── .env                       # Variables de entorno
├── .gitignore                 # Archivos ignorados en git
├── package.json               # Dependencias
└── server.js                  # Punto de entrada
```

---

## 📞 Soporte

Para reportar problemas o sugerencias, consulta los logs:

```bash
tail -f logs/$(date '+%Y-%m-%d').log
```

---

## ✨ Características Futuras

- [ ] Autenticación de usuarios del sistema
- [ ] Dashboard de administración
- [ ] Exportar usuarios a Excel/PDF
- [ ] Búsqueda avanzada
- [ ] Webhooks para cambios en Nexudus

---

**Última actualización:** 30 de marzo de 2026
