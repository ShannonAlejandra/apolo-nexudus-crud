const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const contractRoutes = require('./contractRoutes');
const { validateUserUpdate, validatePagination } = require('../middlewares/validation');
const { verifyToken, requireAdmin } = require('../middlewares/auth');
const rateLimit = require('express-rate-limit');

// Rate limiting para endpoints sensibles
const syncLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 5, // máximo 5 sincronizaciones por hora
  message: 'Demasiadas solicitudes de sincronización. Intenta más tarde.',
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * GET /api/users
 * Obtiene todos los usuarios con paginación
 */
router.get('/', validatePagination, userController.getAllUsers);

/**
 * POST /api/users
 * Crea un nuevo usuario
 */
router.post('/', validateUserUpdate, userController.createUser);

/**
 * GET /api/users/licensed-clients
 * Obtiene solo usuarios con licencia de cliente
 */
router.get('/licensed-clients', validatePagination, userController.getLicensedClients);

/**
 * GET /api/users/stats
 * Obtiene estadísticas de usuarios
 */
router.get('/stats', userController.getStats);

/**
 * POST /api/users/sync
 * Sincroniza usuarios desde las APIs Nexudus
 * REQUIERE AUTENTICACIÓN - endpoint sensible
 */
router.post('/sync', syncLimiter, userController.syncUsers);
/**
 * GET /api/users/:id
 * Obtiene un usuario específico
 */
router.get('/:id', userController.getUserById);

/**
 * PUT /api/users/:id
 * Actualiza un usuario
 */
router.put('/:id', userController.updateUser);

/**
 * DELETE /api/users/:id
 * Elimina un usuario
 */
router.delete('/:id', userController.deleteUser);

/**
 * Rutas de contratos anidadas (DEBE SER AL FINAL)
 * /api/users/:userId/contracts
 */
router.use('/:userId/contracts', contractRoutes);

module.exports = router;
