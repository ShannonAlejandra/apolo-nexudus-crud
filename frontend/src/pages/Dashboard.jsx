import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await userService.getStats();
      
      if (response.data?.data) {
        setStats(response.data.data);
      } else {
        setStats(null);
      }
    } catch (err) {
      console.error('Error cargando estadísticas:', err);
      
      if (err.response?.status === 401) {
        setError('Sesión expirada. Por favor inicia sesión nuevamente.');
      } else if (err.response?.status === 500) {
        setError('Error en el servidor. Intenta más tarde.');
      } else if (err.message === 'Network Error') {
        setError('Error de conexión. Verifica que el backend esté corriendo en http://localhost:3001');
      } else {
        setError('Error al cargar estadísticas. Intenta de nuevo.');
      }
      
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    try {
      setSyncing(true);
      setSyncMessage('');
      setError('');
      
      const response = await userService.syncUsers();
      
      if (response.status === 200 || response.status === 201) {
        setSyncMessage('✓ Sincronización completada exitosamente. Los datos se han actualizado.');
        
        // Recargar estadísticas después de un segundo
        setTimeout(() => {
          fetchStats();
          setSyncMessage('');
        }, 2000);
      }
    } catch (err) {
      console.error('Error sincronizando:', err);
      
      // Manejo ESPECÍFICO de errores sin desloguear
      if (err.response?.status === 401) {
        // Autenticación: Mostrar error pero NO desloguear (el usuario ya lo notará)
        setError('Tu sesión ha expirado. Por favor recarga la página e inicia sesión nuevamente.');
      } else if (err.response?.status === 403) {
        setError('No tienes permisos para sincronizar. Contacta al administrador.');
      } else if (err.response?.status === 500) {
        setError('Error en el servidor durante la sincronización. Por favor intenta más tarde.');
      } else if (err.message === 'Network Error') {
        setError('Error de conexión. Verifica que el backend esté corriendo en http://localhost:3001');
      } else if (err.response?.data?.message) {
        setError('Error en la sincronización: ' + err.response.data.message);
      } else {
        setError('Error al sincronizar. Verifica que el backend esté corriendo.');
      }
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <main>
        <LoadingSpinner message="Cargando panel..." />
      </main>
    );
  }

  return (
    <main>
      <div style={{ marginBottom: 'var(--space-2xl)' }}>
        <h1 style={{ marginBottom: 'var(--space-sm)' }}>Dashboard</h1>
        <p style={{ color: 'var(--gray-600)', margin: 0 }}>Bienvenido al Sistema APOLO de Gestión de Usuarios</p>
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

      {syncMessage && (
        <div className="alert alert-success" style={{ marginBottom: 'var(--space-lg)' }}>
          <span className="alert-icon">✅</span>
          <div>
            <strong>Éxito</strong>
            <p style={{ margin: 'var(--space-xs) 0 0 0' }}>{syncMessage}</p>
          </div>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 grid-cols-2 grid-cols-4" style={{ marginBottom: 'var(--space-2xl)' }}>
          <div className="stat-card blue">
            <div className="stat-number">{stats.totalUsers || 0}</div>
            <div className="stat-label">Total de Usuarios</div>
            <div className="stat-description">Sincronizados de Nexudus</div>
          </div>

          <div className="stat-card green">
            <div className="stat-number">{stats.activeUsers || 0}</div>
            <div className="stat-label">Usuarios Activos</div>
            <div className="stat-description">En estado activo</div>
          </div>

          <div className="stat-card purple">
            <div className="stat-number">{stats.licensedClients || 0}</div>
            <div className="stat-label">Clientes Licenciados</div>
            <div className="stat-description">Con acceso a coworking</div>
          </div>

          <div className="stat-card red">
            <div className="stat-number">{stats.inactiveUsers || 0}</div>
            <div className="stat-label">Usuarios Inactivos</div>
            <div className="stat-description">En estado inactivo</div>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: 'var(--space-2xl)' }}>
        <div className="card-header">
          <h2 className="card-title">🔄 Sincronización con Nexudus</h2>
          <p className="card-subtitle">Actualizar datos desde las APIs</p>
        </div>

        <p style={{ marginBottom: 'var(--space-lg)', color: 'var(--gray-600)' }}>
          Sincroniza en tiempo real los datos de usuarios desde las APIs de Nexudus (sys/users y spaces/coworkers). 
          Esto actualizará toda la información de usuarios y licencias.
        </p>

        <button onClick={handleSync} disabled={syncing} className="btn-primary">
          {syncing ? (
            <>
              <span style={{
                display: 'inline-block',
                width: '16px',
                height: '16px',
                border: '2px solid rgba(255,255,255,0.3)',
                borderTop: '2px solid var(--white)',
                borderRadius: '50%',
                animation: 'spin 0.6s linear infinite',
                marginRight: 'var(--space-sm)',
              }}></span>
              Sincronizando...
            </>
          ) : (
            '⟳ Sincronizar Ahora'
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 grid-cols-2">
        <button
          onClick={() => navigate('/users')}
          className="btn-primary"
          style={{ fontSize: '1.05rem', padding: 'var(--space-lg)' }}
        >
          👥 Ver Todos los Usuarios
        </button>
        <button
          onClick={() => navigate('/licensed-users')}
          className="btn-secondary"
          style={{ fontSize: '1.05rem', padding: 'var(--space-lg)' }}
        >
          🔐 Ver Clientes Licenciados
        </button>
      </div>
    </main>
  );
}
