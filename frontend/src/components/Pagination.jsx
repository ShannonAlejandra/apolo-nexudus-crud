export default function Pagination({ currentPage, totalPages, onPageChange, loading = false }) {
  const pages = [];
  const maxVisible = 5;
  
  // Calcular páginas a mostrar
  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);
  
  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }
  
  // Agregar botón "anterior"
  if (currentPage > 1) {
    pages.push(
      <button
        key="prev"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={loading}
        style={{
          padding: '8px 12px',
          background: 'var(--white)',
          border: '1px solid var(--gray-300)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--primary)',
          fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.5 : 1,
          transition: 'var(--transition)',
          fontSize: '0.9rem',
        }}
        onMouseEnter={(e) => !loading && (e.currentTarget.style.background = 'var(--primary)', e.currentTarget.style.color = 'var(--white)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--white)', e.currentTarget.style.color = 'var(--primary)')}
      >
        ← Anterior
      </button>
    );
  }
  
  // Agregar primera página si no está visible
  if (startPage > 1) {
    pages.push(
      <button
        key="1"
        onClick={() => onPageChange(1)}
        disabled={loading}
        style={{
          padding: '8px 12px',
          background: currentPage === 1 ? 'var(--primary)' : 'var(--white)',
          color: currentPage === 1 ? 'var(--white)' : 'var(--primary)',
          border: '1px solid var(--gray-300)',
          borderRadius: 'var(--radius-md)',
          fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.5 : 1,
          transition: 'var(--transition)',
          fontSize: '0.9rem',
        }}
        onMouseEnter={(e) => !loading && currentPage !== 1 && (e.currentTarget.style.background = 'var(--gray-100)')}
        onMouseLeave={(e) => currentPage !== 1 && (e.currentTarget.style.background = 'var(--white)')}
      >
        1
      </button>
    );
    
    if (startPage > 2) {
      pages.push(
        <span key="dots-start" style={{ color: 'var(--gray-400)', padding: '8px 4px', fontWeight: 600 }}>
          ...
        </span>
      );
    }
  }
  
  // Agregar páginas del rango
  for (let i = startPage; i <= endPage; i++) {
    pages.push(
      <button
        key={i}
        onClick={() => onPageChange(i)}
        disabled={loading}
        style={{
          padding: '8px 12px',
          background: currentPage === i ? 'var(--primary)' : 'var(--white)',
          color: currentPage === i ? 'var(--white)' : 'var(--primary)',
          border: '1px solid var(--gray-300)',
          borderRadius: 'var(--radius-md)',
          fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.5 : 1,
          transition: 'var(--transition)',
          fontSize: '0.9rem',
        }}
        onMouseEnter={(e) => !loading && currentPage !== i && (e.currentTarget.style.background = 'var(--gray-100)')}
        onMouseLeave={(e) => currentPage !== i && (e.currentTarget.style.background = 'var(--white)')}
      >
        {i}
      </button>
    );
  }
  
  // Agregar última página si no está visible
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      pages.push(
        <span key="dots-end" style={{ color: 'var(--gray-400)', padding: '8px 4px', fontWeight: 600 }}>
          ...
        </span>
      );
    }
    
    pages.push(
      <button
        key={totalPages}
        onClick={() => onPageChange(totalPages)}
        disabled={loading}
        style={{
          padding: '8px 12px',
          background: currentPage === totalPages ? 'var(--primary)' : 'var(--white)',
          color: currentPage === totalPages ? 'var(--white)' : 'var(--primary)',
          border: '1px solid var(--gray-300)',
          borderRadius: 'var(--radius-md)',
          fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.5 : 1,
          transition: 'var(--transition)',
          fontSize: '0.9rem',
        }}
        onMouseEnter={(e) => !loading && currentPage !== totalPages && (e.currentTarget.style.background = 'var(--gray-100)')}
        onMouseLeave={(e) => currentPage !== totalPages && (e.currentTarget.style.background = 'var(--white)')}
      >
        {totalPages}
      </button>
    );
  }
  
  // Agregar botón "siguiente"
  if (currentPage < totalPages) {
    pages.push(
      <button
        key="next"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={loading}
        style={{
          padding: '8px 12px',
          background: 'var(--white)',
          border: '1px solid var(--gray-300)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--primary)',
          fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.5 : 1,
          transition: 'var(--transition)',
          fontSize: '0.9rem',
        }}
        onMouseEnter={(e) => !loading && (e.currentTarget.style.background = 'var(--primary)', e.currentTarget.style.color = 'var(--white)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--white)', e.currentTarget.style.color = 'var(--primary)')}
      >
        Siguiente →
      </button>
    );
  }
  
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 'var(--space-sm)',
      padding: 'var(--space-lg)',
      flexWrap: 'wrap',
    }}>
      {pages}
    </div>
  );
}
