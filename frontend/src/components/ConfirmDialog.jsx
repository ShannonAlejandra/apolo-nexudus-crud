export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, loading = false }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
      backdropFilter: 'blur(4px)',
    }}>
      <div 
        style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          maxWidth: '28rem',
          width: '100%',
          margin: 'var(--space-md)',
          padding: 'var(--space-lg)',
          animation: 'slideUp 0.3s ease-out',
        }}
      >
        <h2 style={{
          fontSize: '1.25rem',
          fontWeight: 700,
          color: 'var(--gray-900)',
          marginBottom: 'var(--space-sm)',
          margin: 0,
        }}>
          {title}
        </h2>
        
        <p style={{
          color: 'var(--gray-600)',
          marginBottom: 'var(--space-lg)',
          margin: `var(--space-md) 0 var(--space-lg) 0`,
          lineHeight: 1.6,
        }}>
          {message}
        </p>
        
        <div style={{
          display: 'flex',
          gap: 'var(--space-md)',
          justifyContent: 'flex-end',
        }}>
          <button
            onClick={onCancel}
            disabled={loading}
            style={{
              padding: 'var(--space-sm) var(--space-lg)',
              color: 'var(--gray-700)',
              border: '1px solid var(--gray-300)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--white)',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.5 : 1,
              transition: 'var(--transition)',
            }}
            onMouseEnter={(e) => !loading && (e.currentTarget.style.background = 'var(--gray-50)')}
            onMouseLeave={(e) => e.currentTarget.style.background = 'var(--white)'}
          >
            Cancelar
          </button>
          
          <button
            onClick={onConfirm}
            disabled={loading}
            style={{
              padding: 'var(--space-sm) var(--space-lg)',
              background: 'var(--danger)',
              color: 'var(--white)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              transition: 'var(--transition)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
            }}
            onMouseEnter={(e) => !loading && (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.9)')}
            onMouseLeave={(e) => e.currentTarget.style.background = 'var(--danger)'}
          >
            {loading ? (
              <>
                <div style={{
                  display: 'inline-block',
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTop: '2px solid var(--white)',
                  borderRadius: '50%',
                  animation: 'spin 0.6s linear infinite',
                }} />
                Eliminando...
              </>
            ) : (
              '🗑️ Eliminar'
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
