import { useState, useEffect } from 'react';
import contractService from '../services/contractService';

export default function UserContractManager({ userId }) {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [contractInput, setContractInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (userId) {
      fetchContracts();
    }
  }, [userId]);

  const fetchContracts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await contractService.getUserContracts(userId);
      setContracts(response.data?.data || []);
    } catch (err) {
      console.error('Error cargando contratos:', err);
      setError('Error al cargar contratos. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddContract = async () => {
    if (!contractInput.trim()) {
      setError('Ingresa un ID de contrato válido');
      return;
    }

    // Verificar si ya existe
    if (contracts.some(c => c.contractId === contractInput.trim())) {
      setError('Este contrato ya está asignado');
      return;
    }

    try {
      setAdding(true);
      setError('');
      
      await contractService.addContract(userId, contractInput.trim(), nameInput.trim());
      
      // Recargar contratos
      await fetchContracts();
      
      // Limpiar inputs
      setContractInput('');
      setNameInput('');
    } catch (err) {
      console.error('Error agregando contrato:', err);
      setError(err.response?.data?.message || 'Error al agregar contrato');
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveContract = async (contractId) => {
    if (!window.confirm('¿Estás seguro de que deseas remover este contrato?')) {
      return;
    }

    try {
      setError('');
      await contractService.removeContract(userId, contractId);
      
      // Actualizar lista local
      setContracts(contracts.filter(c => c.contractId !== contractId));
    } catch (err) {
      console.error('Error removiendo contrato:', err);
      setError('Error al remover contrato');
    }
  };

  return (
    <div className="card" style={{ marginTop: 'var(--space-2xl)' }}>
      <div className="card-header">
        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>Gestionar Contratos de Coworking</h3>
        <p style={{ margin: 'var(--space-sm) 0 0 0', color: 'var(--gray-600)', fontSize: '0.9rem' }}>
          Asigna contratos para activar la licencia de cliente
        </p>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 'var(--space-lg)' }}>
          <span className="alert-icon">⚠️</span>
          <div>
            <strong>Error</strong>
            <p style={{ margin: 'var(--space-xs) 0 0 0' }}>{error}</p>
          </div>
        </div>
      )}

      <div style={{ marginBottom: 'var(--space-lg)', paddingBottom: 'var(--space-lg)', borderBottom: '1px solid var(--gray-200)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--space-sm)', fontWeight: 600, color: 'var(--gray-700)' }}>
          Agregar Nuevo Contrato
        </label>
        
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <input
            type="text"
            value={contractInput}
            onChange={(e) => setContractInput(e.target.value)}
            placeholder="ID del contrato (ej: C-12345)"
            className="form-input"
            disabled={adding}
            style={{ marginBottom: 'var(--space-sm)' }}
          />
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Nombre del contrato (opcional)"
            className="form-input"
            disabled={adding}
          />
        </div>

        <button
          onClick={handleAddContract}
          disabled={adding || !contractInput.trim()}
          className="btn-success"
          style={{ whiteSpace: 'nowrap' }}
        >
          {adding ? '⏳ Agregando...' : '➕ Agregar Contrato'}
        </button>
      </div>

      <div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-lg)', color: 'var(--gray-600)' }}>
            <p style={{ margin: 0 }}>Cargando contratos...</p>
          </div>
        ) : contracts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-lg)', color: 'var(--gray-400)' }}>
            <p style={{ margin: 0 }}>📭 Sin contratos asignados</p>
            <p style={{ margin: 'var(--space-sm) 0 0 0', fontSize: '0.9rem' }}>Agrega uno arriba para activar la licencia</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            {contracts.map((contract) => (
              <div
                key={contract.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 'var(--space-md)',
                  background: 'rgba(37, 99, 235, 0.05)',
                  border: '1px solid rgba(37, 99, 235, 0.2)',
                  borderRadius: 'var(--radius-md)',
                  transition: 'var(--transition)',
                }}
              >
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--primary)' }}>
                    {contract.contractName || contract.contractId}
                  </p>
                  <p style={{ margin: 'var(--space-xs) 0 0 0', fontSize: '0.85rem', color: 'var(--gray-500)' }}>
                    ID: {contract.contractId}
                  </p>
                </div>

                <button
                  onClick={() => handleRemoveContract(contract.contractId)}
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: 'var(--danger)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    padding: 'var(--space-sm) var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                  }}
                >
                  🗑️ Remover
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
