export const STATUS_CONFIG = {
  novo_pedido: {
    label: 'Novo Pedido',
    color: '#60a5fa',
    bg: 'rgba(96, 165, 250, 0.1)',
    border: 'rgba(96, 165, 250, 0.25)',
    dot: '#60a5fa',
  },
  aguardando_vendedor: {
    label: 'Aguardando Vendedor',
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.1)',
    border: 'rgba(251, 191, 36, 0.25)',
    dot: '#fbbf24',
  },
  em_separacao: {
    label: 'Em Separação',
    color: '#a78bfa',
    bg: 'rgba(167, 139, 250, 0.1)',
    border: 'rgba(167, 139, 250, 0.25)',
    dot: '#a78bfa',
  },
  saiu_para_entrega: {
    label: 'Saiu para Entrega',
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.1)',
    border: 'rgba(52, 211, 153, 0.25)',
    dot: '#34d399',
  },
  finalizado: {
    label: 'Finalizado',
    color: '#22c55e',
    bg: 'rgba(34, 197, 94, 0.1)',
    border: 'rgba(34, 197, 94, 0.25)',
    dot: '#22c55e',
  },
  cancelado: {
    label: 'Cancelado',
    color: '#f87171',
    bg: 'rgba(248, 113, 113, 0.1)',
    border: 'rgba(248, 113, 113, 0.25)',
    dot: '#f87171',
  },
}

export const STATUS_ORDER = [
  'novo_pedido',
  'aguardando_vendedor',
  'em_separacao',
  'saiu_para_entrega',
  'finalizado',
  'cancelado',
]

export const formatCurrency = (val) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(val || 0)
}

export const formatPhone = (phone) => {
  if (!phone) return '-'
  const d = phone.replace(/\D/g, '')
  if (d.length === 13) return `+${d.slice(0,2)} (${d.slice(2,4)}) ${d.slice(4,9)}-${d.slice(9)}`
  if (d.length === 11) return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`
  if (d.length === 10) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`
  return phone
}

export const formatDate = (dt) => {
  if (!dt) return '-'
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dt))
}

export const formatDateShort = (dt) => {
  if (!dt) return '-'
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  }).format(new Date(dt))
}

export const timeAgo = (dt) => {
  if (!dt) return '-'
  const diff = Date.now() - new Date(dt).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora mesmo'
  if (mins < 60) return `${mins}min atrás`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h atrás`
  const days = Math.floor(hrs / 24)
  return `${days}d atrás`
}
