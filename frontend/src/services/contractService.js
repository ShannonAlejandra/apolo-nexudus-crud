import api from './api';

const contractService = {
  /**
   * Obtiene los contratos de un usuario
   */
  async getUserContracts(userId) {
    return api.get(`/users/${userId}/contracts`);
  },

  /**
   * Agrega un nuevo contrato a un usuario
   */
  async addContract(userId, contractId, contractName = '') {
    return api.post(`/users/${userId}/contracts`, {
      contractId,
      contractName,
    });
  },

  /**
   * Actualiza un contrato del usuario
   */
  async updateContract(userId, contractId, updates) {
    return api.put(`/users/${userId}/contracts/${contractId}`, updates);
  },

  /**
   * Elimina un contrato del usuario
   */
  async removeContract(userId, contractId) {
    return api.delete(`/users/${userId}/contracts/${contractId}`);
  },

  /**
   * Toggle estado del contrato (activo/inactivo)
   */
  async toggleContract(userId, contractId, isActive) {
    return this.updateContract(userId, contractId, { isActive });
  },
};

export default contractService;
