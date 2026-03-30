import { useState, useEffect } from 'react';
import { userService } from '../services/api';
import SearchBar from '../components/SearchBar';
import UserTable from '../components/UserTable';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';

/**
 * Página Usuarios con Licencia
 * Muestra solo usuarios que tienen licencia de cliente
 */
export default function LicensedUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const LIMIT = 10;

  useEffect(() => {
    fetchLicensedUsers();
  }, [searchTerm, currentPage]);

  const fetchLicensedUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await userService.getLicensedClients(currentPage, LIMIT);
      
      if (response.data?.data) {
        setUsers(response.data.data);
        setTotalPages(response.data.pagination?.totalPages || 1);
      } else {
        setUsers([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Error cargando clientes licenciados:', err);
      
      if (err.response?.status === 401) {
        setError('Sesión expirada. Por favor inicia sesión nuevamente.');
      } else if (err.response?.status === 404) {
        setError('No hay clientes con licencia. Sincroniza desde el Dashboard.');
        setUsers([]);
      } else if (err.response?.status === 500) {
        setError('Error en el servidor. Intenta más tarde.');
      } else if (err.message === 'Network Error') {
        setError('Error de conexión. Verifica que el backend esté corriendo en http://localhost:3001');
      } else {
        setError('Error al cargar clientes licenciados. Intenta de nuevo.');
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

  return (
    <main>
      <div style={{ marginBottom: 'var(--space-2xl)' }}>
        <h1 style={{ marginBottom: 'var(--space-sm)' }}>Clientes Licenciados</h1>
        <p style={{ color: 'var(--gray-600)', margin: 0 }}>Usuarios con acceso a licencia de cliente para coworking</p>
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

      <div className="card">
        <SearchBar
          onSearch={handleSearch}
          onFilterChange={() => {}}
          showActiveFilter={false}
        />

        {loading ? (
          <LoadingSpinner message="Cargando clientes licenciados..." />
        ) : (
          <>
            <UserTable
              users={users}
              onDelete={null}
              showContractIds={true}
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
    </main>
  );
}
