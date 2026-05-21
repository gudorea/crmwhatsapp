import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { api } from '../utils/api'
import { formatCurrency, formatPhone, formatDate } from '../utils/format'
import StatusBadge from '../components/StatusBadge'

export default function ClienteDetalhe() {
  const { telefone } = useParams()
  const navigate = useNavigate()
  const [cliente, setCliente] = useState(null)
  const [loading, setLoading] = useState(true)
  const [obs, setObs] = useState('')
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    api.getCliente(telefone).then(data => {
      setCliente(data)
      setObs(data.observacoes || '')
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [telefone])

  const salvarObs = async () => {
    setSalvando(true)
    try {
      await api.atualizarObservacoes(telefone, obs)
      setCliente(prev => ({ ...prev, observacoes: obs }))
    } catch (e) {
      alert('Erro: ' + e.message)
    } finally {
      setSalvando(false)
    }
  }

  if (loading) {
    return <div style={{ padding: '2rem' }}><div className="skeleton" style={{ height: 28, width: 200 }} /></div>
  }

  if (!cliente) {
    return (
      <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>
        Cliente não encontrado.
        <button className="btn-ghost" style={{ marginLeft: 12 }} onClick={() => navigate('/clientes')}>Voltar</button>
      </div>
    )
  }

  const InfoItem = ({ label, value, accent }) => (
    <div>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: '0.9rem', color: accent ? 'var(--accent)' : 'var(--text-1)', fontWeight: accent ? 700 : 400 }}>{value}</div>
    </div>
  )

  return (
    <div style={{ padding: '2rem' }} className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.75rem' }}>
        <button onClick={() => navigate('/clientes')} className="btn-ghost" style={{ padding: '0.4rem' }}>
          <ArrowLeft size={16} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: '50%',
            background: 'var(--accent-glow)', border: '2px solid var(--border-bright)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem', fontWeight: 700, color: 'var(--accent)',
          }}>
            {cliente.nome.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{cliente.nome}</h1>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              {formatPhone(cliente.telefone)}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.25rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Stats */}
          <div className="card">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
              <InfoItem label="Total de Pedidos" value={cliente.total_pedidos} />
              <InfoItem label="Total Gasto" value={formatCurrency(cliente.total_gasto)} accent />
              <InfoItem label="Ticket Médio" value={formatCurrency(cliente.ticket_medio)} />
              <InfoItem label="Último Pedido" value={cliente.ultimo_pedido ? formatDate(cliente.ultimo_pedido) : 'Nunca'} />
              <InfoItem label="Cliente desde" value={formatDate(cliente.criado_em)} />
            </div>
          </div>

          {/* Histórico de pedidos */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)' }}>Histórico de Pedidos</span>
            </div>
            {cliente.pedidos?.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Produto', 'Valor', 'Status', 'Data'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '0.625rem 1rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cliente.pedidos.map(p => (
                    <tr key={p.id} className="table-row" style={{ cursor: 'pointer' }} onClick={() => navigate(`/pedidos/${p.id}`)}>
                      <td style={{ padding: '0.625rem 1rem', color: 'var(--text-1)' }}>
                        <div style={{ fontWeight: 500 }}>{p.produto}</div>
                        {p.codigo_produto && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>{p.codigo_produto}</div>}
                      </td>
                      <td style={{ padding: '0.625rem 1rem', color: 'var(--accent)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>
                        {formatCurrency(p.valor_total)}
                      </td>
                      <td style={{ padding: '0.625rem 1rem' }}><StatusBadge status={p.status} /></td>
                      <td style={{ padding: '0.625rem 1rem', color: 'var(--text-muted)', fontSize: '0.72rem' }}>{formatDate(p.criado_em)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Nenhum pedido registrado
              </div>
            )}
          </div>
        </div>

        {/* Observações */}
        <div>
          <div className="card" style={{ position: 'sticky', top: '1rem' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '0.875rem' }}>
              Observações do Cliente
            </div>
            <textarea
              className="input"
              value={obs}
              onChange={e => setObs(e.target.value)}
              placeholder="Anote informações importantes sobre este cliente..."
              rows={8}
              style={{ resize: 'vertical', fontFamily: 'Sora, sans-serif' }}
            />
            <button
              className="btn-primary"
              style={{ width: '100%', marginTop: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              onClick={salvarObs}
              disabled={salvando}
            >
              <Save size={14} />
              {salvando ? 'Salvando...' : 'Salvar Observações'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
