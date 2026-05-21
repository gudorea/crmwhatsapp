const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const request = async (path, options = {}) => {
  const url = `${API_URL}${path}`
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ erro: 'Erro de rede' }))
    throw new Error(err.erro || `HTTP ${res.status}`)
  }

  return res.json()
}

export const api = {
  // Dashboard
  getDashboard: () => request('/api/dashboard'),

  // Pedidos
  getPedidos: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return request(`/api/pedidos${qs ? '?' + qs : ''}`)
  },
  getPedido: (id) => request(`/api/pedidos/${id}`),
  criarPedido: (data) => request('/api/pedidos', { method: 'POST', body: JSON.stringify(data) }),
  atualizarStatus: (id, status, observacao) =>
    request(`/api/pedidos/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, observacao }),
    }),

  // Clientes
  getClientes: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return request(`/api/clientes${qs ? '?' + qs : ''}`)
  },
  getCliente: (telefone) => request(`/api/clientes/${telefone}`),
  atualizarObservacoes: (telefone, observacoes) =>
    request(`/api/clientes/${telefone}/observacoes`, {
      method: 'PATCH',
      body: JSON.stringify({ observacoes }),
    }),
}
