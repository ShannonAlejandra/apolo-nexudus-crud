const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const sequelize = require('./config/db');
const User = require('./models/User');
const UserContract = require('./models/UserContract');
const userRoutes = require('./routes/userRoutes');
const syncJob = require('./jobs/syncJob');
const nexudusService = require('./services/nexudusService');

dotenv.config();

const app = express();

// ============================================
// MIDDLEWARES DE SEGURIDAD
// ============================================

// Helmet para headers HTTP seguros
app.use(helmet());

// CORS - Permite cualquier puerto localhost para desarrollo
app.use(
  cors({
    origin: function(origin, callback) {
      // Permitir localhost en cualquier puerto, y también requests sin origin (mobile, curl, etc)
      if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
        callback(null, true);
      } else {
        callback(new Error('CORS no permitido'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting global
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutos por defecto
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Demasiadas solicitudes, intenta más tarde',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// ============================================
// INICIALIZACIÓN DE BASE DE DATOS
// ============================================

let dbInitialized = false;

const initializeDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('✓ Conexión a MySQL establecida');

    // Sincronizar modelos
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('✓ Modelos sincronizados con la base de datos');

    dbInitialized = true;
  } catch (error) {
    console.error('✗ Error inicializando la base de datos:', error.message);
    dbInitialized = false;
    // No detener el servidor, pero marcar como no disponible
  }
};

// Inicializar DB al cargar
initializeDatabase();

// ============================================
// RUTAS
// ============================================

app.get('/', (req, res) => {
  res.json({
    message: 'API APOLO Backend',
    version: '1.0.0',
    status: dbInitialized ? 'ready' : 'initializing',
  });
});

/**
 * Health check del servidor
 */
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    message: 'Servidor activo',
    database: dbInitialized ? 'connected' : 'connecting',
    timestamp: new Date(),
  });
});

/**
 * Test de conexión a MySQL
 */
app.get('/api/db-test', async (req, res) => {
  try {
    await sequelize.authenticate();
    const userCount = await User.count();
    res.json({
      ok: true,
      message: 'Conexión a MySQL exitosa',
      database: process.env.DB_NAME,
      usersInDB: userCount,
    });
  } catch (error) {
    console.error('Error de conexión a MySQL:', error);
    res.status(500).json({
      ok: false,
      message: 'Error conectando a MySQL',
      error: error.message,
    });
  }
});

/**
 * Test de conexión a APIs Nexudus
 */
app.get('/api/nexudus-test', async (req, res) => {
  try {
    const isConnected = await nexudusService.validateConnection();
    res.json({
      ok: isConnected,
      message: isConnected
        ? 'Conexión a Nexudus exitosa'
        : 'No se puede conectar a Nexudus',
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: 'Error validando conexión a Nexudus',
      error: error.message,
    });
  }
});

/**
 * Rutas de usuarios
 */
app.use('/api/users', userRoutes);

// ============================================
// MANEJO DE ERRORES
// ============================================

// 404
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: 'Ruta no encontrada',
    path: req.path,
  });
});

// Error global
app.use((err, req, res, next) => {
  console.error('Error no controlado:', err);
  res.status(err.status || 500).json({
    ok: false,
    message: err.message || 'Error interno del servidor',
  });
});

// ============================================
// INICIALIZACIÓN DE JOBS
// ============================================

// COMENTADO: Sincronización automática desactivada
// Los usuarios ahora se sincronizan manualmente a través del endpoint POST /api/users/sync
// Los contratos se manejan manualmente en la tabla user_contracts
// syncJob.start();

module.exports = app;