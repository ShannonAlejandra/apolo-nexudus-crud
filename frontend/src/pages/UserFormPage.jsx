import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userService } from '../services/api';
import UserForm from '../components/UserForm';
import UserContractManager from '../components/UserContractManager';
import LoadingSpinner from '../components/LoadingSpinner';

/**
 * Página Formulario de Usuario
 * Para crear o editar usuarios
 */
export default function UserFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!id);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (id) {
      fetchUser();
    }
  }, [id]);

  const fetchUser = async () => {
    try {
      const response = await userService.getUserById(id);
      setUser(response.data.data);
    } catch (err) {
      setError('Error al cargar el usuario');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      setError('');

      if (id) {
        // Actualizar usuario existente
        await userService.updateUser(id, formData);
        setSuccess('Usuario actualizado exitosamente');
      } else {
        // Crear nuevo usuario
        await userService.createUser(formData);
        setSuccess('Usuario creado exitosamente');
      }

      // Redirigir después de 1.5 segundos
      setTimeout(() => navigate('/users'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar el usuario');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main>
        <LoadingSpinner message="Cargando usuario..." />
      </main>
    );
  }

  return (
    <main>
      <div style={{ maxWidth: '800px', margin: '0 auto', marginBottom: 'var(--space-2xl)' }}>
        <h1 style={{ marginBottom: 'var(--space-sm)' }}>
          {id ? 'Editar Usuario' : 'Nuevo Usuario'}
        </h1>
        <p style={{ color: 'var(--gray-600)', margin: 0 }}>
          {id ? 'Actualiza la información del usuario' : 'Crea un nuevo usuario en el sistema'}
        </p>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 'var(--space-lg)', maxWidth: '800px', margin: '0 auto var(--space-lg) auto' }}>
          <span className="alert-icon">⚠️</span>
          <div>
            <strong>Error</strong>
            <p style={{ margin: 'var(--space-xs) 0 0 0' }}>{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="alert alert-success" style={{ marginBottom: 'var(--space-lg)', maxWidth: '800px', margin: '0 auto var(--space-lg) auto' }}>
          <span className="alert-icon">✅</span>
          <div>
            <strong>Éxito</strong>
            <p style={{ margin: 'var(--space-xs) 0 0 0' }}>{success}</p>
          </div>
        </div>
      )}

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <UserForm
          user={user}
          onSubmit={handleSubmit}
          loading={submitting}
        />

        {id && (
          <UserContractManager userId={parseInt(id)} />
        )}

        <button
          onClick={() => navigate('/users')}
          className="btn-ghost"
          style={{ marginTop: 'var(--space-lg)' }}
        >
          ← Volver a Usuarios
        </button>
      </div>
    </main>
  );
}
