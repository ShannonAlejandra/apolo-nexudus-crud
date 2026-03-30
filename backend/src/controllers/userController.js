const User = require('../models/User');
const UserContract = require('../models/UserContract');
const userSyncService = require('../services/userSyncService');
const { Op } = require('sequelize');

/**
 * Helper: Enriquecer usuario con contratos
 */
const enrichUserWithContracts = async (user) => {
  const contracts = await UserContract.findAll({
    where: { userId: user.id, isActive: true },
    attributes: ['id', 'userId', 'contractId', 'contractName', 'isActive'],
  });

  return {
    ...user.toJSON(),
    contracts,
    isLicensedClient: contracts.length > 0,
    coworkerContractIds: contracts.map(c => c.contractId),
  };
};

/**
 * Obtiene todos los usuarios
 */
exports.getAllUsers = async (req, res) => {
  try {
    const { active, page = 1, limit = 20, search } = req.query;
    
    const where = {};
    
    // Filtro por estado activo
    if (active !== undefined) {
      where.userActive = active === 'true';
    }

    // Búsqueda por nombre o email
    if (search) {
      where[Op.or] = [
        { fullName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    // Enriquecer usuarios con contratos
    const enrichedUsers = await Promise.all(rows.map(enrichUserWithContracts));

    res.json({
      ok: true,
      data: enrichedUsers,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Error en getAllUsers:', error);
    res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

/**
 * Obtiene usuarios con licencia de cliente (que tienen contratos activos)
 */
exports.getLicensedClients = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    
    // Obtener usuarios que tienen contratos activos
    let userIds = [];
    
    const contracts = await UserContract.findAll({
      where: { isActive: true },
      attributes: ['userId'],
      raw: true,
      subQuery: false,
    });

    if (contracts.length > 0) {
      userIds = [...new Set(contracts.map(c => c.userId))];
    }

    const where = { id: { [Op.in]: userIds } };

    // Búsqueda por nombre o email
    if (search) {
      where[Op.or] = [
        { fullName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      where: userIds.length > 0 ? where : { id: { [Op.in]: [-1] } }, // -1 para asegurar que retorne vacío si no hay contratos
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    // Enriquecer usuarios con contratos
    const enrichedUsers = await Promise.all(rows.map(enrichUserWithContracts));

    res.json({
      ok: true,
      data: enrichedUsers,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Error en getLicensedClients:', error);
    res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

/**
 * Obtiene un usuario por ID
 */
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado',
      });
    }

    // Enriquecer con contratos
    const enrichedUser = await enrichUserWithContracts(user);

    res.json({
      ok: true,
      data: enrichedUser,
    });
  } catch (error) {
    console.error('Error en getUserById:', error);
    res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

/**
 * Actualiza un usuario
 */
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, address, userActive } = req.body;

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado',
      });
    }

    // Validar email único si se cambia
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          ok: false,
          message: 'Email ya está registrado',
        });
      }
    }

    const updateData = {};
    if (fullName !== undefined) updateData.fullName = fullName;
    if (email !== undefined) updateData.email = email;
    if (address !== undefined) updateData.address = address;
    if (userActive !== undefined) updateData.userActive = userActive;

    await user.update(updateData);

    res.json({
      ok: true,
      message: 'Usuario actualizado correctamente',
      data: user,
    });
  } catch (error) {
    console.error('Error en updateUser:', error);
    res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

/**
 * Obtiene estadísticas de usuarios
 */
exports.getStats = async (req, res) => {
  try {
    const stats = await userSyncService.getStats();
    res.json({
      ok: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error en getStats:', error);
    res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

/**
 * Sincroniza usuarios desde las APIs Nexudus
 * ENDPOINT SENSIBLE - Requiere autenticación
 */
exports.syncUsers = async (req, res) => {
  try {
    console.log('Iniciando sincronización manual de usuarios...');
    
    const result = await userSyncService.syncAllUsers();
    
    res.json({
      ok: true,
      message: 'Sincronización completada',
      data: result,
    });
  } catch (error) {
    console.error('Error en syncUsers:', error);
    res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

/**
 * Crea un nuevo usuario
 */
exports.createUser = async (req, res) => {
  try {
    const { fullName, email, address, userActive = true } = req.body;

    // Validar que no exista un usuario con mismo email
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        ok: false,
        message: 'El email ya está registrado',
      });
    }

    // Crear nuevo usuario
    const user = await User.create({
      fullName,
      email,
      address,
      userActive,
    });

    // Enriquecer con contratos
    const enrichedUser = await enrichUserWithContracts(user);

    res.status(201).json({
      ok: true,
      message: 'Usuario creado exitosamente',
      data: enrichedUser,
    });
  } catch (error) {
    console.error('Error en createUser:', error);
    res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

/**
 * Elimina un usuario
 */
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado',
      });
    }

    await user.destroy();

    res.json({
      ok: true,
      message: 'Usuario eliminado exitosamente',
    });
  } catch (error) {
    console.error('Error en deleteUser:', error);
    res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};
