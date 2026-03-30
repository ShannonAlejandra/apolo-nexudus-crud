# 🚀 Instrucciones para Iniciar Proyecto APOLO

## Estado Actual ✅
Todos los errores de compilación han sido corregidos. Los archivos están listos para funcionar.

---

## Requisitos Previos

### Backend
✅ Node.js 16.4.0 (ya instalado)
✅ MySQL 8 (debe estar en ejecución)
✅ `.env` configurado con credenciales de API Nexudus

### Frontend
⚠️ **Node.js 20.19+ o 22.12+** (necesita ser actualizado)
- Actualmente tienes: 16.4.0
- Vite requiere versión superior

---

## Paso 1: Verificar Base de Datos MySQL

```bash
# Inicia MySQL (si no está corriendo)
brew services start mysql

# Verifica que MySQL esté activo
mysql -u root -e "SELECT 1;"
```

---

## Paso 2: Iniciar Backend

```bash
cd /Users/shannonestrada/Documents/APOLO/backend

# Opción A: Con npm
npm run dev

# Opción B: Directamente con Node
node server.js
```

**Esperado output:**
```
✅ Base de datos conectada
🚀 Servidor corriendo en http://localhost:3001
```

---

## Paso 3: Actualizar Node.js (IMPORTANTE)

Para usar Vite en el frontend, necesitas actualizar Node.js a 20.19+ o 22.12+:

```bash
# Con Homebrew
brew upgrade node

# O instala directamente con nvm
nvm install 20
nvm use 20
```

Verifica la versión:
```bash
node --version  # Debe ser v20.x.x o v22.x.x
```

---

## Paso 4: Iniciar Frontend

```bash
cd /Users/shannonestrada/Documents/APOLO/frontend

# Limpia la caché de node_modules (si hay problemas)
rm -rf node_modules package-lock.json
npm install

# Inicia el servidor de desarrollo
npm run dev
```

**Esperado output:**
```
➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

---

## Paso 5: Acceder a la Aplicación

1. Abre tu navegador
2. Ve a `http://localhost:5173/`
3. Usa credenciales:
   - **Email:** admin@apolo.gt
   - **Password:** Temporal2025$

---

## Errores Solucionados Hoy

✅ **UserFormPage.jsx** - Código duplicado eliminado
✅ **UserTable.jsx** - Código duplicado eliminado
✅ **Caracteres especiales** - Reemplazados con caracteres seguros

---

## Componentes Nuevos Creados

✅ **Pagination.jsx** - Paginación inteligente y reutilizable
✅ **LoadingSpinner.jsx** - Spinner consistente en toda la app

---

## Si Necesitas Ayuda

Verifica los logs en las terminales:
- **Backend**: Puerto 3001 - Revisa conexión a MySQL
- **Frontend**: Puerto 5173 - Revisa versión de Node.js

```bash
# Test rápido de API
curl http://localhost:3001/api/users

# Test de frontend
curl http://localhost:5173/
```

---

## Estructura de Proyecto

```
APOLO/
├── backend/              # Express + MySQL
│   ├── src/
│   │   ├── routes/       # Rutas API
│   │   ├── controllers/  # Lógica de negocio
│   │   ├── models/       # Modelos de datos
│   │   └── services/     # Servicios (APIs externas)
│   └── server.js
│
└── frontend/             # React + Vite
    ├── src/
    │   ├── pages/        # Páginas (Dashboard, Users, etc)
    │   ├── components/   # Componentes reutilizables
    │   └── services/     # Servicios API
    └── App.jsx
```

---

**Fecha de actualización:** 30 de marzo de 2026  
**Estado:** ✅ Listo para ejecutar
