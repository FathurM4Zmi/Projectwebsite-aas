const styles = {
  primary:   { background: '#2563eb', color: '#fff', border: 'none' },
  secondary: { background: '#f1f5f9', color: '#334155', border: '1px solid #e2e8f0' },
  danger:    { background: '#dc2626', color: '#fff', border: 'none' },
  ghost:     { background: 'transparent', color: '#475569', border: '1px solid #e2e8f0' },
  success:   { background: '#16a34a', color: '#fff', border: 'none' },
}

export default function Button({
  children, variant = 'primary', size = 'md', loading, disabled, fullWidth, onClick, type = 'button', style,
}) {
  const pad = size === 'sm' ? '6px 14px' : size === 'lg' ? '12px 28px' : '9px 20px'
  const fs  = size === 'sm' ? 13 : size === 'lg' ? 16 : 14

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        ...styles[variant],
        padding: pad, fontSize: fs, fontWeight: 600,
        borderRadius: 8, display: 'inline-flex', alignItems: 'center',
        gap: 6, cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.65 : 1,
        width: fullWidth ? '100%' : undefined,
        justifyContent: fullWidth ? 'center' : undefined,
        transition: 'opacity .15s, transform .1s',
        ...style,
      }}
    >
      {loading && (
        <span style={{
          width: 14, height: 14, border: '2px solid currentColor',
          borderTopColor: 'transparent', borderRadius: '50%',
          display: 'inline-block', animation: 'spin .6s linear infinite',
        }} />
      )}
      {children}
    </button>
  )
}
