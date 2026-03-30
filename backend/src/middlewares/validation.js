const Joi = require('joi');

/**
 * Middleware para validar actualización de usuario
 */
const validateUserUpdate = (req, res, next) => {
  const schema = Joi.object({
    fullName: Joi.string().min(3).max(255).optional(),
    email: Joi.string().email().optional(),
    address: Joi.string().max(500).optional(),
    userActive: Joi.boolean().optional(),
  });

  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    const messages = error.details.map(detail => detail.message);
    return res.status(400).json({
      ok: false,
      message: 'Validación fallida',
      errors: messages,
    });
  }

  req.validatedData = value;
  next();
};

/**
 * Middleware para validar parámetros de paginación
 */
const validatePagination = (req, res, next) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    search: Joi.string().max(100).optional(),
    active: Joi.string().valid('true', 'false').optional(),
  });

  const { error, value } = schema.validate(req.query, {
    abortEarly: false,
  });

  if (error) {
    const messages = error.details.map(detail => detail.message);
    return res.status(400).json({
      ok: false,
      message: 'Parámetros inválidos',
      errors: messages,
    });
  }

  Object.assign(req.query, value);
  next();
};

module.exports = {
  validateUserUpdate,
  validatePagination,
};
