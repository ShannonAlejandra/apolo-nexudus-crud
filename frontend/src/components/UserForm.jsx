import { useState, useEffect } from 'react';

/**
 * Componente UserForm
 * Formulario CRUD para editar/crear usuarios
 */
export default function UserForm({ user, onSubmit, loading = false }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    address: '',
    userActive: true,
  });

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        address: user.address || '',
        userActive: user.userActive !== false,
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="card-header">
        <h2 className="card-title">Información del Usuario</h2>
        <p className="card-subtitle">Completa los datos del usuario</p>
      </div>

      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <label htmlFor="fullName" style={{ display: 'block', marginBottom: 'var(--space-sm)', fontWeight: 600, color: 'var(--gray-700)' }}>
          Nombre Completo *
        </label>
        <input
          type="text"
          id="fullName"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          required
          readOnly={!!user && user.id}
          className="form-input"
          style={{ backgroundColor: !!user && user.id ? 'var(--gray-100)' : 'var(--white)' }}
        />
      </div>

      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <label htmlFor="email" style={{ display: 'block', marginBottom: 'var(--space-sm)', fontWeight: 600, color: 'var(--gray-700)' }}>
          Email *
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          readOnly={!!user && user.id}
          className="form-input"
          style={{ backgroundColor: !!user && user.id ? 'var(--gray-100)' : 'var(--white)' }}
        />
      </div>

      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <label htmlFor="address" style={{ display: 'block', marginBottom: 'var(--space-sm)', fontWeight: 600, color: 'var(--gray-700)' }}>
          Dirección
        </label>
        <textarea
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows={3}
          className="form-input"
          placeholder="Ingresa la dirección del usuario"
          style={{ minHeight: '120px', fontFamily: 'var(--font-sans)', resize: 'vertical' }}
        />
      </div>

      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', cursor: 'pointer' }}>
          <input
            type="checkbox"
            name="userActive"
            checked={formData.userActive}
            onChange={handleChange}
            style={{ width: '20px', height: '20px', cursor: 'pointer' }}
          />
          <span style={{ fontWeight: 600, color: 'var(--gray-700)' }}>Usuario Activo</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary"
        style={{ width: '100%', marginTop: 'var(--space-lg)' }}
      >
        {loading ? (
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
            Guardando...
          </>
        ) : (
          'Guardar Cambios'
        )}
      </button>
    </form>
  );
}
