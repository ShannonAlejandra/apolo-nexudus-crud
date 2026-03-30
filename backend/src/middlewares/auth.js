const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

/**
 * Middleware para verificar token JWT
 * Requiere header: Authorization: Bearer <token>
 */
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      ok: false,
      message: 'Token no proporcionado',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      ok: false,
      message: 'Token inválido o expirado',
    });
  }
};

/**
 * Middleware para operaciones sensibles (sincronización)
 * Por ahora permite cualquier token válido, pero puedes agregar roles después
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      ok: false,
      message: 'Autenticación requerida',
    });
  }

  // Aquí puedes agregar validación de roles si lo necesitas
  // if (req.user.role !== 'admin') {
  //   return res.status(403).json({
  //     ok: false,
  //     message: 'No tienes permisos para esta acción',
  //   });
  // }

  next();
};

module.exports = {
  verifyToken,
  requireAdmin,
};
