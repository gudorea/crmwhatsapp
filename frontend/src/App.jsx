import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import DashboardPage from './pages/Dashboard'
import PedidosPage from './pages/Pedidos'
import PedidoDetalhe from './pages/PedidoDetalhe'
import KanbanPage from './pages/Kanban'
import ClientesPage from './pages/Clientes'
import ClienteDetalhe from './pages/ClienteDetalhe'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/pedidos" element={<PedidosPage />} />
          <Route path="/pedidos/:id" element={<PedidoDetalhe />} />
          <Route path="/kanban" element={<KanbanPage />} />
          <Route path="/clientes" element={<ClientesPage />} />
          <Route path="/clientes/:telefone" element={<ClienteDetalhe />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
