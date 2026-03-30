import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

export default function UserTable({ users, onDelete, showContractIds = false }) {
  if (!users || users.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
        <p style={{ color: 'var(--gray-500)', fontSize: '1.1rem', margin: 0 }}>
          📭 No hay usuarios para mostrar
        </p>
        <p style={{ color: 'var(--gray-400)', marginTop: 'var(--space-sm)', margin: 0 }}>
          Sincroniza desde el Dashboard para cargar usuarios
        </p>
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)' }}>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        background: 'var(--white)',
      }}>
        <thead>
          <tr style={{
            background: 'linear-gradient(135deg, var(--gray-800) 0%, var(--gray-700) 100%)',
            color: 'var(--white)',
          }}>
            <th style={{ padding: 'var(--space-md)', textAlign: 'left', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Nombre</th>
            <th style={{ padding: 'var(--space-md)', textAlign: 'left', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email</th>
            <th style={{ padding: 'var(--space-md)', textAlign: 'left', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Dirección</th>
            <th style={{ padding: 'var(--space-md)', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Estado</th>
            {showContractIds && (
              <th style={{ padding: 'var(--space-md)', textAlign: 'left', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Contratos</th>
            )}
            <th style={{ padding: 'var(--space-md)', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Licencia</th>
            <th style={{ padding: 'var(--space-md)', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, idx) => (
            <tr 
              key={user.id || idx}
              style={{
                borderBottom: '1px solid var(--gray-200)',
                background: idx % 2 === 0 ? 'var(--white)' : 'rgba(249, 250, 251, 0.5)',
                transition: 'var(--transition)',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249, 250, 251, 0.8)'}
              onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? 'var(--white)' : 'rgba(249, 250, 251, 0.5)'}
            >
              <td style={{ padding: 'var(--space-md)', color: 'var(--gray-900)', fontWeight: 600, fontSize: '0.95rem' }}>{user.fullName}</td>
              <td style={{ padding: 'var(--space-md)', color: 'var(--gray-600)', fontSize: '0.9rem' }}>{user.email}</td>
              <td style={{ padding: 'var(--space-md)', color: 'var(--gray-600)', fontSize: '0.9rem' }}>{user.address || '-'}</td>
              <td style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                <StatusBadge status={user.userActive} type="active" />
              </td>
              {showContractIds && (
                <td style={{ padding: 'var(--space-md)', color: 'var(--gray-600)', fontSize: '0.9rem' }}>
                  {user.coworkerContractIds?.length ? user.coworkerContractIds.join(', ') : '-'}
                </td>
              )}
              <td style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                <StatusBadge status={user.isLicensedClient} type="license" />
              </td>
              <td style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center' }}>
                  <Link
                    to={`/users/${user.id}/edit`}
                    style={{
                      color: 'var(--primary)',
                      textDecoration: 'none',
                      fontWeight: 600,
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-sm)',
                      transition: 'var(--transition)',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(37, 99, 235, 0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    ✏️ Editar
                  </Link>
                  {onDelete && (
                    <button
                      onClick={() => onDelete(user.id)}
                      style={{
                        color: 'var(--danger)',
                        background: 'none',
                        border: 'none',
                        fontWeight: 600,
                        padding: '4px 8px',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        transition: 'var(--transition)',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      🗑️ Eliminar
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
