import { useState } from 'react';

export default function SearchBar({ onSearch, onFilterChange, showActiveFilter = false }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState(null);

  const handleSearch = (value) => {
    setSearchTerm(value);
    onSearch(value);
  };

  const handleFilterChange = (value) => {
    setActiveFilter(value);
    onFilterChange(value);
  };

  return (
    <div style={{
      display: 'flex',
      gap: 'var(--space-lg)',
      flexWrap: 'wrap',
      marginBottom: 'var(--space-lg)',
    }}>
      <div style={{ flex: 1, minWidth: '200px' }}>
        <input
          type="text"
          placeholder="🔍 Buscar por nombre o email..."
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          className="form-input"
          style={{ width: '100%' }}
        />
      </div>
      
      {showActiveFilter && (
        <select
          value={activeFilter ?? ''}
          onChange={(e) => handleFilterChange(e.target.value === '' ? null : e.target.value === 'true')}
          className="form-input"
          style={{ minWidth: '150px' }}
        >
          <option value="">Todos los Estados</option>
          <option value="true">✅ Activos</option>
          <option value="false">❌ Inactivos</option>
        </select>
      )}
    </div>
  );
}
