import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

export default function Navbar() {
  const navigate = useNavigate();
  const isAuthenticated = !!localStorage.getItem('token');

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      boxShadow: 'var(--shadow-md)',
      padding: 'var(--space-md) var(--space-lg)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 'var(--space-lg)',
      }}>
        <Link 
          to="/" 
          style={{
            color: 'var(--white)',
            textDecoration: 'none',
            fontSize: '1.5rem',
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-md)',
          }}
        >
          <div style={{
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(10px)',
            color: 'var(--white)',
            padding: 'var(--space-sm) var(--space-md)',
            borderRadius: 'var(--radius-sm)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            fontWeight: 900,
            fontSize: '1rem',
          }}>
            APOLO
          </div>
          <span>Gestión de Usuarios</span>
        </Link>

        {isAuthenticated && (
          <ul style={{
            listStyle: 'none',
            display: 'flex',
            gap: 'var(--space-md)',
            alignItems: 'center',
            margin: 0,
            padding: 0,
          }}>
            <li>
              <Link 
                to="/dashboard"
                style={{
                  color: 'var(--white)',
                  textDecoration: 'none',
                  fontWeight: 600,
                  padding: 'var(--space-sm) var(--space-md)',
                  borderRadius: 'var(--radius-md)',
                  transition: 'var(--transition)',
                  display: 'inline-block',
                }}
                className="nav-link"
              >
                Dashboard
              </Link>
            </li>
            <li>
              <Link 
                to="/users"
                style={{
                  color: 'var(--white)',
                  textDecoration: 'none',
                  fontWeight: 600,
                  padding: 'var(--space-sm) var(--space-md)',
                  borderRadius: 'var(--radius-md)',
                  transition: 'var(--transition)',
                  display: 'inline-block',
                }}
                className="nav-link"
              >
                👥 Usuarios
              </Link>
            </li>
            <li>
              <Link 
                to="/licensed-users"
                style={{
                  color: 'var(--white)',
                  textDecoration: 'none',
                  fontWeight: 600,
                  padding: 'var(--space-sm) var(--space-md)',
                  borderRadius: 'var(--radius-md)',
                  transition: 'var(--transition)',
                  display: 'inline-block',
                }}
                className="nav-link"
              >
                🔐 Licenciados
              </Link>
            </li>
            <li>
              <button
                onClick={handleLogout}
                style={{
                  background: 'rgba(255, 59, 48, 0.8)',
                  color: 'var(--white)',
                  padding: 'var(--space-sm) var(--space-lg)',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                }}
                className="nav-logout-btn"
              >
                Cerrar Sesión
              </button>
            </li>
          </ul>
        )}
      </div>

      <style>{`
        .nav-link:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: translateY(-1px);
        }
        
        .nav-logout-btn:hover {
          background: rgba(255, 59, 48, 1);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 59, 48, 0.4);
        }
      `}</style>
    </nav>
  );
}
