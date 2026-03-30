import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/api';
import SearchBar from '../components/SearchBar';
import UserTable from '../components/UserTable';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';

/**
 * Página Usuarios
 * Lista todos los usuarios con opciones de búsqueda y CRUD
 */
export default function UsersPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, userId: null });
  const [deleting, setDeleting] = useState(false);

  const LIMIT = 10;

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, activeFilter, currentPage]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await userService.getAllUsers(
        currentPage,
        LIMIT,
        searchTerm,
        activeFilter
      );
      
      if (response.data?.data) {
        setUsers(response.data.data);
        setTotalPages(response.data.pagination?.totalPages || 1);
      } else {
        // Si no hay datos pero tampoco error, mostrar lista vacía
        setUsers([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Error cargando usuarios:', err);
      
      // Manejo específico de errores
      if (err.response?.status === 401) {
        setError('Sesión expirada. Por favor inicia sesión nuevamente.');
      } else if (err.response?.status === 404) {
        setError('No hay usuarios para mostrar. Sincroniza desde el Dashboard.');
        setUsers([]);
      } else if (err.response?.status === 500) {
        setError('Error en el servidor. Intenta más tarde.');
      } else if (err.message === 'Network Error') {
        setError('Error de conexión. Verifica que el backend esté corriendo en http://localhost:3001');
      } else {
        setError('Error al cargar usuarios. Intenta de nuevo.');
      }
      
      setUsers([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleDeleteClick = (userId) => {
    setDeleteDialog({ isOpen: true, userId });
  };

  const handleConfirmDelete = async () => {
    try {
      setDeleting(true);
      // Aquí iría la llamada DELETE si el backend lo soporta
      // await userService.deleteUser(deleteDialog.userId);
      setUsers(users.filter(u => u.id !== deleteDialog.userId));
      setDeleteDialog({ isOpen: false, userId: null });
    } catch (err) {
      setError('Error al eliminar usuario');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2xl)' }}>
        <div>
          <h1 style={{ marginBottom: 'var(--space-sm)' }}>Usuarios del Sistema</h1>
          <p style={{ color: 'var(--gray-600)', margin: 0 }}>Gestión y administración de todos los usuarios sincronizados</p>
        </div>
        <button
          onClick={() => navigate('/users/new')}
          className="btn-success"
          style={{ whiteSpace: 'nowrap' }}
        >
          + Nuevo Usuario
        </button>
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

      <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SearchBar
          onSearch={handleSearch}
          onFilterChange={handleFilterChange}
          showActiveFilter={true}
        />

        {loading ? (
          <LoadingSpinner message="Cargando usuarios..." />
        ) : (
          <>
            <UserTable
              users={users}
              onDelete={handleDeleteClick}
              showContractIds={false}
            />

            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                loading={loading}
              />
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="Eliminar Usuario"
        message="¿Estás seguro de que deseas eliminar este usuario?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, userId: null })}
        loading={deleting}
      />
    </main>
  );
}
