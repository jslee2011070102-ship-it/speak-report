import { NavLink, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'

interface AppShellProps {
  title: string
  showBack?: boolean
  actions?: ReactNode
  children: ReactNode
}

export default function AppShell({ title, showBack, actions, children }: AppShellProps) {
  const navigate = useNavigate()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      {/* Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: '#fff', borderBottom: '1px solid var(--gray-200)',
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '0 16px', height: 56,
      }}>
        {showBack && (
          <button
            onClick={() => navigate(-1)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px 4px', color: 'var(--primary)', fontSize: 20 }}
          >
            ←
          </button>
        )}
        <h1 style={{ flex: 1, fontSize: 18, fontWeight: 700, color: 'var(--gray-900)' }}>{title}</h1>
        {actions && <div>{actions}</div>}
      </header>

      {/* Content */}
      <main style={{ flex: 1, overflowY: 'auto', paddingBottom: 80 }}>
        {children}
      </main>

      {/* Bottom Nav */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: '#fff', borderTop: '1px solid var(--gray-200)',
        display: 'flex', height: 64,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}>
        <NavLink to="/" end style={navStyle}>
          {({ isActive }) => (
            <NavItem icon="🎙️" label="새 회의" active={isActive} />
          )}
        </NavLink>
        <NavLink to="/reports" style={navStyle}>
          {({ isActive }) => (
            <NavItem icon="📋" label="보고서" active={isActive} />
          )}
        </NavLink>
      </nav>
    </div>
  )
}

function navStyle() {
  return { flex: 1, textDecoration: 'none', display: 'flex' }
}

function NavItem({ icon, label, active }: { icon: string; label: string; active: boolean }) {
  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: 2, cursor: 'pointer',
      color: active ? 'var(--primary)' : 'var(--gray-400)',
    }}>
      <span style={{ fontSize: 22 }}>{icon}</span>
      <span style={{ fontSize: 11, fontWeight: active ? 700 : 400 }}>{label}</span>
    </div>
  )
}
