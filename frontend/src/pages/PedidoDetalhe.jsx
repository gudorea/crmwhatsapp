import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Package, User, Truck, Clock, CheckCircle } from 'lucide-react'
import { api } from '../utils/api'
import { formatCurrency, formatPhone, formatDate, STATUS_CONFIG, STATUS_ORDER } from '../utils/format'
import StatusBadge from '../components/StatusBadge'

export default function PedidoDetalhe() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [pedido, setPedido] = useState(null)
  const [loading, setLoading] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [novoStatus, setNovoStatus] = useState('')

  useEffect(() => {
    api.getPedido(id).then(data => {
      setPedido(data)
      setNovoStatus(data.status)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [id])

  const atualizarStatus = async () => {
    if (novoStatus === pedido.status) return
    setAtualizando(true)
    try {
      const res = await api.atualizarStatus(id, novoStatus)
      setPedido(prev => ({ ...prev, ...res.pedido }))
    } catch (e) {
      alert('Erro ao atualizar status: ' + e.message)
    } finally {
      setAtualizando(false)
    }
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="skeleton" style={{ height: 28, width: 200, marginBottom: '1.5rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {[...Array(4)].map((_, i) => <div key={i} className="card skeleton" style={{ height: 120 }} />)}
        </div>
      </div>
    )
  }

  if (!pedido) {
    return (
      <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>
        Pedido não encontrado.
        <button className="btn-ghost" style={{ marginLeft: 12 }} onClick={() => navigate('/pedidos')}>
          Voltar
        </button>
      </div>
    )
  }

  const InfoRow = ({ label, value, mono }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
      <span style={{ fontSize: '0.875rem', color: 'var(--text-1)', fontFamily: mono ? 'JetBrains Mono, monospace' : undefined }}>
        {value || '-'}
      </span>
    </div>
  )

  return (
    <div style={{ padding: '2rem' }} className="animate-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.75rem' }}>
        <button onClick={() => navigate('/pedidos')} className="btn-ghost" style={{ padding: '0.4rem' }}>
          <ArrowLeft size={16} />
        </button>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Pedido</h1>
            <code style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: 'var(--bg-3)', padding: '2px 8px', borderRadius: 4, fontFamily: 'JetBrains Mono, monospace' }}>
              {pedido.id?.substring(0, 8)}...
            </code>
          </div>
          <div style={{ marginTop: 4 }}><StatusBadge status={pedido.status} /></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.25rem' }}>
        {/* Main info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Produto */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
              <Package size={16} color="var(--accent)" />
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)' }}>Produto</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
              <InfoRow label="Produto" value={pedido.produto} />
              <InfoRow label="Código" value={pedido.codigo_produto} mono />
              <InfoRow label="ID Produto" value={pedido.id_produto} mono />
              <InfoRow label="Cor" value={pedido.cor} />
              <InfoRow label="Tamanho" value={pedido.tamanho} />
              <InfoRow label="Quantidade" value={pedido.quantidade} />
              <InfoRow label="Valor Total" value={formatCurrency(pedido.valor_total)} />
            </div>
          </div>

          {/* Cliente */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
              <User size={16} color="var(--accent)" />
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)' }}>Cliente</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
              <InfoRow label="Nome" value={pedido.nome_cliente} />
              <InfoRow label="Telefone" value={formatPhone(pedido.telefone)} />
              <InfoRow label="Total de Compras" value={pedido.total_pedidos} />
              <InfoRow label="Total Gasto" value={formatCurrency(pedido.total_gasto)} />
            </div>
            {pedido.observacoes_cliente && (
              <div style={{ marginTop: '0.875rem', padding: '0.75rem', background: 'var(--bg-3)', borderRadius: 8, fontSize: '0.8rem', color: 'var(--text-2)', borderLeft: '3px solid var(--accent)' }}>
                <strong style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Obs. cliente: </strong>
                {pedido.observacoes_cliente}
              </div>
            )}
            <button
              onClick={() => navigate(`/clientes/${pedido.telefone}`)}
              className="btn-ghost"
              style={{ marginTop: '0.875rem', fontSize: '0.75rem' }}
            >
              Ver perfil do cliente →
            </button>
          </div>

          {/* Entrega */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
              <Truck size={16} color="var(--accent)" />
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)' }}>Entrega</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              <InfoRow label="Forma de Entrega" value={pedido.forma_entrega} />
              <InfoRow label="Endereço" value={pedido.endereco} />
            </div>
          </div>

          {/* Observações */}
          {pedido.observacao && (
            <div className="card" style={{ borderLeft: '3px solid var(--accent)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                Observação do Pedido
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-2)', margin: 0 }}>{pedido.observacao}</p>
            </div>
          )}

          {/* Logs */}
          {pedido.logs?.length > 0 && (
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
                <Clock size={16} color="var(--accent)" />
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)' }}>Histórico</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {pedido.logs.map(log => (
                  <div key={log.id} style={{ display: 'flex', gap: 10, fontSize: '0.8rem' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', marginTop: 5, flexShrink: 0 }} />
                    <div>
                      <span style={{ color: 'var(--text-2)' }}>{log.descricao}</span>
                      <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.7rem' }}>{formatDate(log.criado_em)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Mudar status */}
          <div className="card">
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '1rem' }}>
              Atualizar Status
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: '1rem' }}>
              {STATUS_ORDER.map(s => {
                const cfg = STATUS_CONFIG[s]
                const selected = novoStatus === s
                return (
                  <button
                    key={s}
                    onClick={() => setNovoStatus(s)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '0.5rem 0.75rem',
                      borderRadius: 8,
                      border: `1px solid ${selected ? cfg.border : 'var(--border)'}`,
                      background: selected ? cfg.bg : 'transparent',
                      color: selected ? cfg.color : 'var(--text-muted)',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: selected ? 600 : 400,
                      textAlign: 'left',
                      transition: 'all 0.15s',
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: selected ? cfg.dot : 'var(--bg-4)', flexShrink: 0 }} />
                    {cfg.label}
                    {selected && <CheckCircle size={12} style={{ marginLeft: 'auto' }} />}
                  </button>
                )
              })}
            </div>
            <button
              className="btn-primary"
              style={{ width: '100%', opacity: novoStatus === pedido.status ? 0.5 : 1 }}
              disabled={novoStatus === pedido.status || atualizando}
              onClick={atualizarStatus}
            >
              {atualizando ? 'Atualizando...' : 'Salvar Status'}
            </button>
          </div>

          {/* Meta */}
          <div className="card">
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '1rem' }}>
              Informações
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <InfoRow label="Origem" value={pedido.origem} />
              <InfoRow label="Data do Pedido" value={formatDate(pedido.data_pedido)} />
              <InfoRow label="Criado em" value={formatDate(pedido.criado_em)} />
              <InfoRow label="Atualizado em" value={formatDate(pedido.atualizado_em)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
