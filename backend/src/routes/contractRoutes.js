const express = require('express');
const router = express.Router({ mergeParams: true });
const { verifyToken } = require('../middlewares/auth');
const User = require('../models/User');
const UserContract = require('../models/UserContract');

/**
 * GET /api/users/:userId/contracts
 * Obtener contratos asignados a un usuario
 */
router.get('/', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;

    const contracts = await UserContract.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    res.json({
      ok: true,
      data: contracts,
    });
  } catch (err) {
    console.error('Error obteniendo contratos:', err);
    res.status(500).json({
      ok: false,
      message: 'Error al obtener contratos del usuario',
      error: err.message,
    });
  }
});

/**
 * POST /api/users/:userId/contracts
 * Agregar un nuevo contrato a un usuario
 */
router.post('/', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { contractId, contractName } = req.body;

    // Validaciones
    if (!contractId) {
      return res.status(400).json({
        ok: false,
        message: 'El ID del contrato es requerido',
      });
    }

    // Verificar que el usuario existe
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado',
      });
    }

    // Verificar si el contrato ya existe
    const existingContract = await UserContract.findOne({
      where: { userId, contractId },
    });

    if (existingContract) {
      return res.status(409).json({
        ok: false,
        message: 'Este usuario ya tiene asignado este contrato',
      });
    }

    // Crear contrato
    const newContract = await UserContract.create({
      userId,
      contractId,
      contractName: contractName || `Contrato ${contractId}`,
      isActive: true,
    });

    res.status(201).json({
      ok: true,
      message: 'Contrato asignado exitosamente',
      data: newContract,
    });
  } catch (err) {
    console.error('Error creando contrato:', err);
    res.status(500).json({
      ok: false,
      message: 'Error al asignar contrato al usuario',
      error: err.message,
    });
  }
});

/**
 * PUT /api/users/:userId/contracts/:contractId
 * Actualizar contrato (ej: desactivar)
 */
router.put('/:contractId', verifyToken, async (req, res) => {
  try {
    const { userId, contractId } = req.params;
    const { contractName, isActive } = req.body;

    const contract = await UserContract.findOne({
      where: { userId, contractId },
    });

    if (!contract) {
      return res.status(404).json({
        ok: false,
        message: 'Contrato no encontrado',
      });
    }

    // Actualizar campos
    if (contractName !== undefined) contract.contractName = contractName;
    if (isActive !== undefined) contract.isActive = isActive;

    await contract.save();

    res.json({
      ok: true,
      message: 'Contrato actualizado exitosamente',
      data: contract,
    });
  } catch (err) {
    console.error('Error actualizando contrato:', err);
    res.status(500).json({
      ok: false,
      message: 'Error al actualizar contrato',
      error: err.message,
    });
  }
});

/**
 * DELETE /api/users/:userId/contracts/:contractId
 * Eliminar contrato de un usuario
 */
router.delete('/:contractId', verifyToken, async (req, res) => {
  try {
    const { userId, contractId } = req.params;

    const contract = await UserContract.findOne({
      where: { userId, contractId },
    });

    if (!contract) {
      return res.status(404).json({
        ok: false,
        message: 'Contrato no encontrado',
      });
    }

    await contract.destroy();

    res.json({
      ok: true,
      message: 'Contrato eliminado exitosamente',
    });
  } catch (err) {
    console.error('Error eliminando contrato:', err);
    res.status(500).json({
      ok: false,
      message: 'Error al eliminar contrato',
      error: err.message,
    });
  }
});

module.exports = router;
