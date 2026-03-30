export default function StatusBadge({ status, type = 'active' }) {
  const isActive = status === true || status === 1 || status === '1' || status === 'true';

  const getStyle = () => {
    if (type === 'license') {
      return {
        bg: isActive ? 'rgba(59, 130, 246, 0.15)' : 'rgba(107, 114, 128, 0.15)',
        color: isActive ? 'var(--primary)' : 'var(--gray-600)',
        text: isActive ? '✅ Licenciado' : '❌ No licenciado',
      };
    }
    return {
      bg: isActive ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
      color: isActive ? 'var(--success)' : 'var(--danger)',
      text: isActive ? '✅ Activo' : '❌ Inactivo',
    };
  };

  const style = getStyle();

  return (
    <span 
      style={{
        display: 'inline-block',
        padding: '6px 12px',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.85rem',
        fontWeight: 600,
        background: style.bg,
        color: style.color,
        whiteSpace: 'nowrap',
        transition: 'var(--transition)',
      }}
    >
      {style.text}
    </span>
  );
}
