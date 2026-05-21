const { query } = require('../db');

// GET /api/dashboard
const getDashboard = async (req, res) => {
  try {
    const [
      totalPorStatus,
      faturamento,
      pedidosRecentes,
      pedidosPorDia,
      topProdutos
    ] = await Promise.all([
      // Total por status
      query(`
        SELECT status, COUNT(*) as total
        FROM pedidos
        GROUP BY status
      `),

      // Faturamento
      query(`
        SELECT
          COALESCE(SUM(valor_total), 0) as faturamento_total,
          COALESCE(SUM(CASE WHEN status = 'finalizado' THEN valor_total ELSE 0 END), 0) as faturamento_realizado,
          COALESCE(SUM(CASE WHEN status NOT IN ('cancelado', 'finalizado') THEN valor_total ELSE 0 END), 0) as faturamento_pendente,
          COALESCE(AVG(valor_total), 0) as ticket_medio,
          COUNT(*) as total_pedidos,
          COUNT(DISTINCT telefone) as total_clientes
        FROM pedidos
      `),

      // Pedidos recentes (últimas 24h)
      query(`
        SELECT * FROM pedidos
        WHERE criado_em >= NOW() - INTERVAL '24 hours'
        ORDER BY criado_em DESC
        LIMIT 10
      `),

      // Pedidos por dia (últimos 7 dias)
      query(`
        SELECT
          DATE(criado_em) as dia,
          COUNT(*) as total,
          COALESCE(SUM(valor_total), 0) as valor
        FROM pedidos
        WHERE criado_em >= NOW() - INTERVAL '7 days'
        GROUP BY DATE(criado_em)
        ORDER BY dia ASC
      `),

      // Top produtos
      query(`
        SELECT produto, COUNT(*) as total_pedidos, SUM(valor_total) as total_valor
        FROM pedidos
        WHERE status != 'cancelado'
        GROUP BY produto
        ORDER BY total_pedidos DESC
        LIMIT 5
      `)
    ]);

    // Monta objeto de contagem por status
    const contagemStatus = {
      novo_pedido: 0,
      aguardando_vendedor: 0,
      em_separacao: 0,
      saiu_para_entrega: 0,
      finalizado: 0,
      cancelado: 0
    };

    totalPorStatus.rows.forEach(row => {
      contagemStatus[row.status] = parseInt(row.total);
    });

    const fat = faturamento.rows[0];

    return res.json({
      resumo: {
        totalPedidos: parseInt(fat.total_pedidos),
        totalClientes: parseInt(fat.total_clientes),
        faturamentoTotal: parseFloat(fat.faturamento_total),
        faturamentoRealizado: parseFloat(fat.faturamento_realizado),
        faturamentoPendente: parseFloat(fat.faturamento_pendente),
        ticketMedio: parseFloat(fat.ticket_medio)
      },
      porStatus: contagemStatus,
      pedidosRecentes: pedidosRecentes.rows,
      pedidosPorDia: pedidosPorDia.rows,
      topProdutos: topProdutos.rows
    });
  } catch (err) {
    console.error('Erro no dashboard:', err);
    return res.status(500).json({ erro: 'Erro interno ao carregar dashboard' });
  }
};

module.exports = { getDashboard };
