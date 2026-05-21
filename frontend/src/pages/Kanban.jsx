import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw, Plus } from 'lucide-react'
import { api } from '../utils/api'
import { formatCurrency, formatPhone, timeAgo, STATUS_CONFIG, STATUS_ORDER } from '../utils/format'
import StatusBadge from '../components/StatusBadge'

export default function KanbanPage() {
  const navigate = useNavigate()
  const [colunas, setColunas] = useState({})
  const [loading, setLoading] = useState(true)
  const dragItem = useRef(null)
  const dragSource = useRef(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.getPedidos({ limite: 200 })
      const grouped = {}
      STATUS_ORDER.forEach(s => { grouped[s] = [] })
      res.pedidos.forEach(p => {
        if (grouped[p.status]) grouped[p.status].push(p)
      })
      setColunas(grouped)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDragStart = (e, pedidoId, statusOrigem) => {
    dragItem.current = pedidoId
    dragSource.current = statusOrigem
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDrop = async (e, statusDestino) => {
    e.preventDefault()
    const pedidoId = dragItem.current
    const statusOrigem = dragSource.current
    if (!pedidoId || statusOrigem === statusDestino) return

    // Optimistic update
    setColunas(prev => {
      const next = { ...prev }
      const pedido = next[statusOrigem].find(p => p.id === pedidoId)
      if (!pedido) return prev
      next[statusOrigem] = next[statusOrigem].filter(p => p.id !== pedidoId)
      next[statusDestino] = [{ ...pedido, status: statusDestino }, ...next[statusDestino]]
      return next
    })

    try {
      await api.atualizarStatus(pedidoId, statusDestino)
    } catch (e) {
      alert('Erro ao mover pedido: ' + e.message)
      load() // Reverte
    }

    dragItem.current = null
    dragSource.current = null
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="skeleton" style={{ height: 28, width: 150, marginBottom: '1.5rem' }} />
        <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }}>
          {STATUS_ORDER.map(s => (
            <div key={s} className="kanban-col" style={{ minHeight: 300 }}>
              <div style={{ padding: '1rem' }}>
                <div className="skeleton" style={{ height: 16, width: '60%', marginBottom: 16 }} />
                {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 80, marginBottom: 8, borderRadius: 8 }} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem', height: '100%' }} className="animate-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Kanban</h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
            Arraste os cards para mudar o status dos pedidos
          </p>
        </div>
        <button onClick={load} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <RefreshCw size={14} /> Atualizar
        </button>
      </div>

      {/* Board */}
      <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1.5rem', alignItems: 'flex-start' }}>
        {STATUS_ORDER.map(status => {
          const cfg = STATUS_CONFIG[status]
          const pedidos = colunas[status] || []

          return (
            <div
              key={status}
              className="kanban-col"
              style={{ minWidth: 280, maxWidth: 280 }}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status)}
            >
              {/* Col header */}
              <div style={{
                padding: '0.875rem 1rem',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'sticky',
                top: 0,
                background: 'var(--bg-2)',
                borderRadius: '11px 11px 0 0',
                zIndex: 1,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.dot, display: 'inline-block' }} />
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-2)' }}>{cfg.label}</span>
                </div>
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: cfg.color,
                  background: cfg.bg,
                  border: `1px solid ${cfg.border}`,
                  borderRadius: 20,
                  padding: '1px 8px',
                  minWidth: 24,
                  textAlign: 'center',
                }}>
                  {pedidos.length}
                </span>
              </div>

              {/* Cards */}
              <div style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: 8, minHeight: 80 }}>
                {pedidos.length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    padding: '1.5rem 0.5rem',
                    color: 'var(--text-muted)',
                    fontSize: '0.75rem',
                    border: '2px dashed var(--border)',
                    borderRadius: 8,
                  }}>
                    Arraste um card aqui
                  </div>
                ) : (
                  pedidos.map(pedido => (
                    <div
                      key={pedido.id}
                      className="kanban-card"
                      draggable
                      onDragStart={(e) => handleDragStart(e, pedido.id, status)}
                    >
                      {/* Card header */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-1)' }}>
                          {pedido.nome_cliente}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', flexShrink: 0, marginLeft: 4 }}>
                          {timeAgo(pedido.criado_em)}
                        </span>
                      </div>

                      {/* Produto */}
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {pedido.produto}
                        {pedido.cor && ` · ${pedido.cor}`}
                        {pedido.tamanho && ` · ${pedido.tamanho}`}
                      </div>

                      {/* Telefone */}
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 8, fontFamily: 'JetBrains Mono, monospace' }}>
                        {formatPhone(pedido.telefone)}
                      </div>

                      {/* Footer */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
                          {formatCurrency(pedido.valor_total)}
                        </span>
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/pedidos/${pedido.id}`) }}
                          style={{
                            fontSize: '0.65rem',
                            color: 'var(--text-muted)',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '2px 6px',
                            borderRadius: 4,
                            transition: 'color 0.15s',
                          }}
                          onMouseEnter={e => e.target.style.color = 'var(--text-2)'}
                          onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
                        >
                          Ver detalhes →
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
