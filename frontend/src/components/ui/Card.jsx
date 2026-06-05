export default function Card({ children, style, padding = '24px' }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 12,
      boxShadow: '0 1px 3px rgba(0,0,0,.08), 0 1px 2px rgba(0,0,0,.04)',
      border: '1px solid #f1f5f9',
      padding,
      ...style,
    }}>
      {children}
    </div>
  )
}
