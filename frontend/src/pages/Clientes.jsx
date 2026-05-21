import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, RefreshCw, Users, ShoppingBag, TrendingUp, Clock } from 'lucide-react'
import { api } from '../utils/api'
import { formatCurrency, formatPhone, formatDate } from '../utils/format'

export default function ClientesPage() {
  const navigate = useNavigate()
  const [clientes, setClientes] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (busca) params.busca = busca
      const res = await api.getClientes(params)
      setClientes(res.clientes)
      setTotal(res.total)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [busca])

  useEffect(() => { load() }, [load])

  return (
    <div style={{ padding: '2rem' }} className="animate-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Clientes</h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {total} cliente{total !== 1 ? 's' : ''} cadastrado{total !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={load} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <RefreshCw size={14} /> Atualizar
        </button>
      </div>

      {/* Busca */}
      <div style={{ position: 'relative', maxWidth: 360, marginBottom: '1.5rem' }}>
        <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          className="input"
          style={{ paddingLeft: 32 }}
          placeholder="Buscar por nome ou telefone..."
          value={busca}
          onChange={e => setBusca(e.target.value)}
        />
      </div>

      {/* Grid de clientes */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card skeleton" style={{ height: 160 }} />
          ))}
        </div>
      ) : clientes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <Users size={40} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
          <p>Nenhum cliente encontrado</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {clientes.map(c => (
            <div
              key={c.id}
              className="card card-hover"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/clientes/${c.telefone}`)}
            >
              {/* Header do card */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.875rem' }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-1)', marginBottom: 2 }}>{c.nome}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {formatPhone(c.telefone)}
                  </div>
                </div>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: 'var(--accent-glow)',
                  border: '1px solid var(--border-bright)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: 'var(--accent)',
                  flexShrink: 0,
                }}>
                  {c.nome.charAt(0).toUpperCase()}
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div style={{ textAlign: 'center', padding: '0.5rem', background: 'var(--bg-3)', borderRadius: 8 }}>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>{c.total_pedidos}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>pedidos</div>
                </div>
                <div style={{ textAlign: 'center', padding: '0.5rem', background: 'var(--bg-3)', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)' }}>
                    {formatCurrency(c.total_gasto).replace('R$', '').trim()}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>total gasto</div>
                </div>
                <div style={{ textAlign: 'center', padding: '0.5rem', background: 'var(--bg-3)', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-2)' }}>
                    {formatCurrency(c.ticket_medio).replace('R$', '').trim()}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>ticket médio</div>
                </div>
              </div>

              {/* Último pedido */}
              {c.ultimo_pedido && (
                <div style={{ marginTop: '0.75rem', fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={11} />
                  Último pedido: {new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(new Date(c.ultimo_pedido))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
