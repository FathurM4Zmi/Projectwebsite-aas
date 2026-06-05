export default function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>
          {label}
        </label>
      )}
      <input
        {...props}
        style={{
          padding: '9px 12px', borderRadius: 8, fontSize: 14,
          border: `1px solid ${error ? '#dc2626' : '#e2e8f0'}`,
          outline: 'none', width: '100%', background: '#fff',
          transition: 'border-color .15s',
          ...props.style,
        }}
        onFocus={(e) => { e.target.style.borderColor = '#2563eb'; props.onFocus?.(e) }}
        onBlur={(e)  => { e.target.style.borderColor = error ? '#dc2626' : '#e2e8f0'; props.onBlur?.(e) }}
      />
      {error && <span style={{ fontSize: 12, color: '#dc2626' }}>{error}</span>}
    </div>
  )
}

export function Textarea({ label, error, rows = 4, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{label}</label>}
      <textarea
        rows={rows}
        {...props}
        style={{
          padding: '9px 12px', borderRadius: 8, fontSize: 14, resize: 'vertical',
          border: `1px solid ${error ? '#dc2626' : '#e2e8f0'}`,
          outline: 'none', width: '100%', background: '#fff',
          ...props.style,
        }}
      />
      {error && <span style={{ fontSize: 12, color: '#dc2626' }}>{error}</span>}
    </div>
  )
}

export function Select({ label, error, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{label}</label>}
      <select
        {...props}
        style={{
          padding: '9px 12px', borderRadius: 8, fontSize: 14,
          border: `1px solid ${error ? '#dc2626' : '#e2e8f0'}`,
          outline: 'none', width: '100%', background: '#fff',
          ...props.style,
        }}
      >
        {children}
      </select>
      {error && <span style={{ fontSize: 12, color: '#dc2626' }}>{error}</span>}
    </div>
  )
}
