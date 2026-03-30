const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nexudusUserId: {
    type: DataTypes.BIGINT,
    allowNull: true,
    field: 'nexudus_user_id',
  },
  nexudusCoworkerId: {
    type: DataTypes.BIGINT,
    allowNull: true,
    field: 'nexudus_coworker_id',
  },
  fullName: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'fullname',
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    field: 'email',
    validate: {
      isEmail: true,
    },
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'address',
  },
  userActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'user_active',
  },
  coworkerContractIds: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'coworker_contract_ids',
  },
  isLicensedClient: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_licensed_client',
  },
  sourceUser: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'source_user',
  },
  sourceCoworker: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'source_coworker',
  },
  lastSyncedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'last_synced_at',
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
  tableName: 'users',
  timestamps: true,
});

module.exports = User;