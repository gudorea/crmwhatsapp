import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, Filter, RefreshCw, Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import { api } from '../utils/api'
import { formatCurrency, formatPhone, formatDate, STATUS_CONFIG, STATUS_ORDER } from '../utils/format'
import StatusBadge from '../components/StatusBadge'

const COLUNAS = [
  { key: 'nome_cliente', label: 'Cliente' },
  { key: 'telefone', label: 'Telefone' },
  { key: 'produto', label: 'Produto' },
  { key: 'codigo_produto', label: 'Código' },
  { key: 'cor', label: 'Cor' },
  { key: 'tamanho', label: 'Tam.' },
  { key: 'quantidade', label: 'Qtd' },
  { key: 'valor_total', label: 'Valor' },
  { key: 'forma_entrega', label: 'Entrega' },
  { key: 'status', label: 'Status' },
  { key: 'criado_em', label: 'Data' },
  { key: 'acoes', label: '' },
]

export default function PedidosPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [pedidos, setPedidos] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [statusFiltro, setStatusFiltro] = useState(searchParams.get('status') || '')
  const [pagina, setPagina] = useState(1)
  const limite = 25

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { pagina, limite }
      if (busca) params.busca = busca
      if (statusFiltro) params.status = statusFiltro
      const res = await api.getPedidos(params)
      setPedidos(res.pedidos)
      setTotal(res.total)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [pagina, busca, statusFiltro])

  useEffect(() => { load() }, [load])

  const totalPaginas = Math.ceil(total / limite)

  return (
    <div style={{ padding: '2rem' }} className="animate-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Pedidos</h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {total} pedido{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={load} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <RefreshCw size={14} /> Atualizar
        </button>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input"
            style={{ paddingLeft: 32 }}
            placeholder="Buscar por cliente, produto ou código..."
            value={busca}
            onChange={e => { setBusca(e.target.value); setPagina(1) }}
          />
        </div>

        <div style={{ position: 'relative' }}>
          <Filter size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          <select
            className="input"
            style={{ paddingLeft: 32, width: 220, cursor: 'pointer' }}
            value={statusFiltro}
            onChange={e => { setStatusFiltro(e.target.value); setPagina(1) }}
          >
            <option value="">Todos os status</option>
            {STATUS_ORDER.map(s => (
              <option key={s} value={s}>{STATUS_CONFIG[s]?.label || s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabela */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {COLUNAS.map(c => (
                  <th key={c.key} style={{
                    textAlign: 'left',
                    padding: '0.75rem 1rem',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    fontSize: '0.7rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    whiteSpace: 'nowrap',
                    background: 'var(--bg-2)',
                  }}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    {COLUNAS.map(c => (
                      <td key={c.key} style={{ padding: '0.75rem 1rem' }}>
                        <div className="skeleton" style={{ height: 14, width: c.key === 'status' ? 100 : '80%' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : pedidos.length === 0 ? (
                <tr>
                  <td colSpan={COLUNAS.length} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhum pedido encontrado
                  </td>
                </tr>
              ) : (
                pedidos.map(p => (
                  <tr key={p.id} className="table-row">
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-1)', whiteSpace: 'nowrap' }}>{p.nome_cliente}</td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem' }}>
                      {formatPhone(p.telefone)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-2)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.produto}</td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem' }}>{p.codigo_produto || '-'}</td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-2)' }}>{p.cor || '-'}</td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-2)' }}>{p.tamanho || '-'}</td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-2)', textAlign: 'center' }}>{p.quantidade}</td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--accent)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatCurrency(p.valor_total)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-2)', textTransform: 'capitalize' }}>
                      {p.forma_entrega || '-'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}><StatusBadge status={p.status} /></td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', fontSize: '0.72rem' }}>
                      {formatDate(p.criado_em)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <button
                        onClick={() => navigate(`/pedidos/${p.id}`)}
                        className="btn-ghost"
                        style={{ padding: '0.3rem 0.6rem', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <Eye size={13} /> Ver
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginação */}
        {totalPaginas > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 1rem', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Mostrando {((pagina - 1) * limite) + 1}–{Math.min(pagina * limite, total)} de {total}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-ghost" style={{ padding: '0.3rem 0.6rem' }} disabled={pagina === 1} onClick={() => setPagina(p => p - 1)}>
                <ChevronLeft size={14} />
              </button>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-2)', padding: '0.3rem 0.75rem', background: 'var(--bg-3)', borderRadius: 6 }}>
                {pagina} / {totalPaginas}
              </span>
              <button className="btn-ghost" style={{ padding: '0.3rem 0.6rem' }} disabled={pagina === totalPaginas} onClick={() => setPagina(p => p + 1)}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
