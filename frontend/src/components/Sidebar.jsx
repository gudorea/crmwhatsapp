import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  Kanban,
  Users,
  MessageSquare,
  Zap,
} from 'lucide-react'

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/pedidos', icon: ShoppingBag, label: 'Pedidos' },
  { to: '/kanban', icon: Kanban, label: 'Kanban' },
  { to: '/clientes', icon: Users, label: 'Clientes' },
]

export default function Sidebar() {
  return (
    <aside
      style={{
        width: 220,
        flexShrink: 0,
        background: 'var(--bg-1)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
      }}
    >
      {/* Logo */}
      <div style={{ padding: '1.5rem 1.25rem 1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <MessageSquare size={18} color="#0a0f0d" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.2 }}>
              CRM
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              WhatsApp
            </div>
          </div>
        </div>

        {/* Badge n8n */}
        <div
          style={{
            marginTop: '0.875rem',
            padding: '0.375rem 0.75rem',
            background: 'var(--accent-glow)',
            border: '1px solid var(--border-bright)',
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Zap size={11} color="var(--accent)" />
          <span style={{ fontSize: '0.65rem', color: 'var(--text-3)', fontWeight: 600, letterSpacing: '0.05em' }}>
            CONECTADO AO N8N
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '0.5rem 0.75rem', flex: 1 }}>
        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.08em', padding: '0.5rem 0.25rem 0.25rem', textTransform: 'uppercase' }}>
          Menu
        </div>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          v1.0.0 · AVISA API
        </div>
      </div>
    </aside>
  )
}
