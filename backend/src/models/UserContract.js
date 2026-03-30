const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const UserContract = sequelize.define('UserContract', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id',
  },
  contractId: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'contract_id',
  },
  contractName: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'contract_name',
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active',
  },
  createdAt: {
    type: DataTypes.DATE,
    field: 'created_at',
  },
  updatedAt: {
    type: DataTypes.DATE,
    field: 'updated_at',
  },
}, {
  tableName: 'user_contracts',
  timestamps: true,
});

module.exports = UserContract;