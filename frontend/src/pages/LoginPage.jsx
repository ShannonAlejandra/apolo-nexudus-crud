import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (email && password) {
        const token = btoa(`${email}:${password}:${Date.now()}`);
        authService.setToken(token);
        navigate('/dashboard');
      } else {
        setError('Por favor completa los campos requeridos');
      }
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-web">
      <div className="login-panel-left">
        <div className="login-brand">
          <div className="logo-box-web">APOLO</div>
          <h1>Gestión Avanzada de Usuarios</h1>
          <p>Sincronización inteligente desde Nexudus</p>
        </div>

        <div className="login-features">
          <div className="feature-item">
            <div className="feature-icon">🔄</div>
            <div className="feature-text">
              <h3>Sincronización Automática</h3>
              <p>Integración en tiempo real con tus APIs Nexudus</p>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon">🔐</div>
            <div className="feature-text">
              <h3>Seguridad Empresarial</h3>
              <p>Autenticación JWT y cifrado de datos</p>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon">📊</div>
            <div className="feature-text">
              <h3>Análisis Completo</h3>
              <p>Reportes detallados y estadísticas en tiempo real</p>
            </div>
          </div>
        </div>

        <div className="login-footer-left">
          <p>© 2026 APOLO. Todos los derechos reservados.</p>
        </div>
      </div>

      <div className="login-panel-right">
        <div className="login-form-container">
          <div className="login-form-header">
            <h2>Acceso a tu Cuenta</h2>
            <p>Ingresa tus credenciales para continuar</p>
          </div>

          {error && (
            <div className="alert alert-error">
              <span className="alert-icon">⚠️</span>
              <div>
                <strong>Error de autenticación</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form-web">
            <div className="form-group-web">
              <label htmlFor="email">Correo Electrónico</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@empresa.com"
                required
                autoFocus
                className="form-input-web"
              />
            </div>

            <div className="form-group-web">
              <label htmlFor="password">Contraseña</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                required
                className="form-input-web"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-login-web">
              {loading ? (
                <>
                  <span className="spinner-small"></span>
                  Verificando credenciales...
                </>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>

          <div className="login-footer-right">
            <div className="demo-notice">
              <p><strong>Modo de Demostración</strong></p>
              <p>Usa cualquier email y contraseña para probar el sistema</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
