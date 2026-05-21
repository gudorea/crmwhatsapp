import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TrendingUp, ShoppingBag, Users, Clock, Package, Truck,
  CheckCircle, XCircle, RefreshCw, ArrowRight
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts'
import { api } from '../utils/api'
import { formatCurrency, formatDate, timeAgo } from '../utils/format'
import StatusBadge from '../components/StatusBadge'

const StatCard = ({ icon: Icon, label, value, sub, color, onClick }) => (
  <div
    className="card card-hover"
    style={{ cursor: onClick ? 'pointer' : 'default' }}
    onClick={onClick}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {label}
        </div>
        <div style={{ fontSize: '1.75rem', fontWeight: 700, color: color || 'var(--text-1)', lineHeight: 1 }}>
          {value}
        </div>
        {sub && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>
        )}
      </div>
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: color ? `${color}18` : 'var(--bg-4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: `1px solid ${color ? `${color}30` : 'var(--border)'}`,
        }}
      >
        <Icon size={18} color={color || 'var(--text-muted)'} />
      </div>
    </div>
  </div>
)

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="card" style={{ padding: '0.75rem', fontSize: '0.8rem', minWidth: 140 }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
        <div style={{ color: 'var(--accent)', fontWeight: 600 }}>
          {formatCurrency(payload[0]?.value)}
        </div>
        <div style={{ color: 'var(--text-2)' }}>
          {payload[1]?.value} pedidos
        </div>
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const load = async () => {
    try {
      setLoading(true)
      const res = await api.getDashboard()
      setData(res)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) {
    return (
      <div style={{ padding: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card">
              <div className="skeleton" style={{ height: 20, width: '60%', marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 32, width: '40%' }} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!data) return null

  const { resumo, porStatus, pedidosRecentes, pedidosPorDia, topProdutos } = data

  const chartData = pedidosPorDia?.map(d => ({
    dia: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(new Date(d.dia)),
    valor: parseFloat(d.valor),
    pedidos: parseInt(d.total),
  })) || []

  return (
    <div style={{ padding: '2rem' }} className="animate-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-1)' }}>Dashboard</h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
            Visão geral dos seus pedidos
          </p>
        </div>
        <button onClick={load} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <RefreshCw size={14} /> Atualizar
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard icon={ShoppingBag} label="Total de Pedidos" value={resumo.totalPedidos} color="#60a5fa" onClick={() => navigate('/pedidos')} />
        <StatCard icon={TrendingUp} label="Faturamento Realizado" value={formatCurrency(resumo.faturamentoRealizado)} sub="pedidos finalizados" color="#22c55e" />
        <StatCard icon={Clock} label="Aguardando Vendedor" value={porStatus.aguardando_vendedor} color="#fbbf24" onClick={() => navigate('/pedidos?status=aguardando_vendedor')} />
        <StatCard icon={Package} label="Em Separação" value={porStatus.em_separacao} color="#a78bfa" onClick={() => navigate('/pedidos?status=em_separacao')} />
        <StatCard icon={Truck} label="Saiu para Entrega" value={porStatus.saiu_para_entrega} color="#34d399" onClick={() => navigate('/pedidos?status=saiu_para_entrega')} />
        <StatCard icon={CheckCircle} label="Finalizados" value={porStatus.finalizado} color="#22c55e" onClick={() => navigate('/pedidos?status=finalizado')} />
        <StatCard icon={XCircle} label="Cancelados" value={porStatus.cancelado} color="#f87171" onClick={() => navigate('/pedidos?status=cancelado')} />
        <StatCard icon={Users} label="Total de Clientes" value={resumo.totalClientes} color="#38bdf8" onClick={() => navigate('/clientes')} />
      </div>

      {/* Charts + Recentes */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Chart */}
        <div className="card">
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '1rem' }}>
            Faturamento — últimos 7 dias
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="dia" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => formatCurrency(v).replace('R$', 'R$')} width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="valor" stroke="#22c55e" fill="url(#colorValor)" strokeWidth={2} dot={{ fill: '#22c55e', r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              Sem dados nos últimos 7 dias
            </div>
          )}
        </div>

        {/* Top produtos */}
        <div className="card">
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '1rem' }}>
            Produtos mais vendidos
          </div>
          {topProdutos?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {topProdutos.map((p, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: 6,
                    background: 'var(--bg-4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)',
                    flexShrink: 0,
                  }}>{i + 1}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-1)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.produto}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {p.total_pedidos} pedido{p.total_pedidos !== 1 ? 's' : ''} · {formatCurrency(p.total_valor)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Sem dados ainda</div>
          )}
        </div>
      </div>

      {/* Pedidos recentes */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)' }}>
            Pedidos recentes (últimas 24h)
          </div>
          <button onClick={() => navigate('/pedidos')} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}>
            Ver todos <ArrowRight size={12} />
          </button>
        </div>
        {pedidosRecentes?.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  {['Cliente', 'Produto', 'Valor', 'Status', 'Há quanto tempo'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '0.5rem 0.75rem', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pedidosRecentes.map(p => (
                  <tr key={p.id} className="table-row" onClick={() => navigate(`/pedidos/${p.id}`)} style={{ cursor: 'pointer' }}>
                    <td style={{ padding: '0.625rem 0.75rem', color: 'var(--text-1)', fontWeight: 500 }}>{p.nome_cliente}</td>
                    <td style={{ padding: '0.625rem 0.75rem', color: 'var(--text-2)' }}>{p.produto}</td>
                    <td style={{ padding: '0.625rem 0.75rem', color: 'var(--accent)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>{formatCurrency(p.valor_total)}</td>
                    <td style={{ padding: '0.625rem 0.75rem' }}><StatusBadge status={p.status} /></td>
                    <td style={{ padding: '0.625rem 0.75rem', color: 'var(--text-muted)' }}>{timeAgo(p.criado_em)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Nenhum pedido nas últimas 24h
          </div>
        )}
      </div>
    </div>
  )
}
