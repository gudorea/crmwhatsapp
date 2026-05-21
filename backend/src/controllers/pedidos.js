const { query } = require('../db');

const STATUS_VALIDOS = [
  'novo_pedido',
  'aguardando_vendedor',
  'em_separacao',
  'saiu_para_entrega',
  'finalizado',
  'cancelado'
];

// Busca ou cria cliente pelo telefone
async function upsertCliente(nome, telefone) {
  // Tenta buscar cliente existente
  const existing = await query(
    'SELECT * FROM clientes WHERE telefone = $1',
    [telefone]
  );

  if (existing.rows.length > 0) {
    // Atualiza nome se necessário
    await query(
      'UPDATE clientes SET nome = $1, atualizado_em = NOW() WHERE telefone = $2',
      [nome, telefone]
    );
    return existing.rows[0].id;
  }

  // Cria novo cliente
  const novo = await query(
    `INSERT INTO clientes (nome, telefone, total_pedidos, total_gasto, ticket_medio, ultimo_pedido)
     VALUES ($1, $2, 0, 0, 0, NOW())
     RETURNING id`,
    [nome, telefone]
  );
  return novo.rows[0].id;
}

// Atualiza estatísticas do cliente
async function atualizarEstatisticasCliente(telefone) {
  await query(
    `UPDATE clientes SET
      total_pedidos = (
        SELECT COUNT(*) FROM pedidos
        WHERE telefone = $1 AND status != 'cancelado'
      ),
      total_gasto = (
        SELECT COALESCE(SUM(valor_total), 0) FROM pedidos
        WHERE telefone = $1 AND status = 'finalizado'
      ),
      ticket_medio = (
        SELECT COALESCE(AVG(valor_total), 0) FROM pedidos
        WHERE telefone = $1 AND status = 'finalizado'
      ),
      ultimo_pedido = (
        SELECT MAX(criado_em) FROM pedidos WHERE telefone = $1
      ),
      atualizado_em = NOW()
    WHERE telefone = $1`,
    [telefone]
  );
}

// POST /api/pedidos
const criarPedido = async (req, res) => {
  try {
    const {
      nome_cliente,
      telefone,
      produto,
      id_produto,
      codigo_produto,
      cor,
      tamanho,
      quantidade,
      valor_total,
      forma_entrega,
      endereco,
      status,
      origem,
      observacao,
      data_pedido
    } = req.body;

    // Validações obrigatórias
    if (!nome_cliente || !telefone || !produto) {
      return res.status(400).json({
        erro: 'Campos obrigatórios: nome_cliente, telefone, produto'
      });
    }

    // Sanitiza telefone (só números)
    const telefoneLimpo = telefone.replace(/\D/g, '');

    // Status padrão sempre aguardando_vendedor quando vem do n8n
    const statusFinal = 'aguardando_vendedor';

    // Upsert cliente
    const clienteId = await upsertCliente(nome_cliente, telefoneLimpo);

    // Cria pedido
    const resultado = await query(
      `INSERT INTO pedidos (
        cliente_id, nome_cliente, telefone, produto, id_produto, codigo_produto,
        cor, tamanho, quantidade, valor_total, forma_entrega, endereco,
        status, origem, observacao, data_pedido
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
      RETURNING *`,
      [
        clienteId,
        nome_cliente,
        telefoneLimpo,
        produto,
        id_produto || null,
        codigo_produto || null,
        cor || null,
        tamanho || null,
        parseInt(quantidade) || 1,
        parseFloat(valor_total) || 0,
        forma_entrega || null,
        endereco || null,
        statusFinal,
        origem || 'agente_whatsapp_avisa',
        observacao || null,
        data_pedido ? new Date(data_pedido) : new Date()
      ]
    );

    const pedido = resultado.rows[0];

    // Log
    await query(
      `INSERT INTO logs (pedido_id, acao, status_novo, descricao, ip_origem)
       VALUES ($1, 'pedido_criado', $2, $3, $4)`,
      [pedido.id, statusFinal, `Pedido criado via ${origem || 'agente_whatsapp_avisa'}`, req.ip]
    );

    // Atualiza stats do cliente
    await atualizarEstatisticasCliente(telefoneLimpo);

    return res.status(201).json({
      sucesso: true,
      mensagem: 'Pedido criado com sucesso',
      pedido
    });
  } catch (err) {
    console.error('Erro ao criar pedido:', err);
    return res.status(500).json({ erro: 'Erro interno ao criar pedido', detalhe: err.message });
  }
};

// GET /api/pedidos
const listarPedidos = async (req, res) => {
  try {
    const {
      status,
      telefone,
      busca,
      pagina = 1,
      limite = 50,
      ordem = 'criado_em',
      direcao = 'DESC'
    } = req.query;

    const ordens = ['criado_em', 'valor_total', 'nome_cliente', 'status'];
    const ordemFinal = ordens.includes(ordem) ? ordem : 'criado_em';
    const direcaoFinal = direcao === 'ASC' ? 'ASC' : 'DESC';

    let whereClause = [];
    let params = [];
    let paramIdx = 1;

    if (status) {
      whereClause.push(`p.status = $${paramIdx++}`);
      params.push(status);
    }
    if (telefone) {
      whereClause.push(`p.telefone = $${paramIdx++}`);
      params.push(telefone.replace(/\D/g, ''));
    }
    if (busca) {
      whereClause.push(`(p.nome_cliente ILIKE $${paramIdx} OR p.produto ILIKE $${paramIdx} OR p.codigo_produto ILIKE $${paramIdx})`);
      params.push(`%${busca}%`);
      paramIdx++;
    }

    const where = whereClause.length > 0 ? `WHERE ${whereClause.join(' AND ')}` : '';
    const offset = (parseInt(pagina) - 1) * parseInt(limite);

    const [pedidos, total] = await Promise.all([
      query(
        `SELECT p.*, c.observacoes as observacoes_cliente
         FROM pedidos p
         LEFT JOIN clientes c ON c.id = p.cliente_id
         ${where}
         ORDER BY p.${ordemFinal} ${direcaoFinal}
         LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
        [...params, parseInt(limite), offset]
      ),
      query(`SELECT COUNT(*) FROM pedidos p ${where}`, params)
    ]);

    return res.json({
      pedidos: pedidos.rows,
      total: parseInt(total.rows[0].count),
      pagina: parseInt(pagina),
      limite: parseInt(limite),
      totalPaginas: Math.ceil(parseInt(total.rows[0].count) / parseInt(limite))
    });
  } catch (err) {
    console.error('Erro ao listar pedidos:', err);
    return res.status(500).json({ erro: 'Erro interno ao listar pedidos' });
  }
};

// GET /api/pedidos/:id
const buscarPedido = async (req, res) => {
  try {
    const { id } = req.params;

    const [pedido, logsResult] = await Promise.all([
      query(
        `SELECT p.*, c.observacoes as observacoes_cliente, c.total_pedidos, c.total_gasto
         FROM pedidos p
         LEFT JOIN clientes c ON c.id = p.cliente_id
         WHERE p.id = $1`,
        [id]
      ),
      query(
        'SELECT * FROM logs WHERE pedido_id = $1 ORDER BY criado_em ASC',
        [id]
      )
    ]);

    if (pedido.rows.length === 0) {
      return res.status(404).json({ erro: 'Pedido não encontrado' });
    }

    return res.json({
      ...pedido.rows[0],
      logs: logsResult.rows
    });
  } catch (err) {
    console.error('Erro ao buscar pedido:', err);
    return res.status(500).json({ erro: 'Erro interno ao buscar pedido' });
  }
};

// PATCH /api/pedidos/:id/status
const atualizarStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, observacao } = req.body;

    if (!status || !STATUS_VALIDOS.includes(status)) {
      return res.status(400).json({
        erro: 'Status inválido',
        statusValidos: STATUS_VALIDOS
      });
    }

    const pedidoAtual = await query('SELECT * FROM pedidos WHERE id = $1', [id]);
    if (pedidoAtual.rows.length === 0) {
      return res.status(404).json({ erro: 'Pedido não encontrado' });
    }

    const statusAnterior = pedidoAtual.rows[0].status;

    const resultado = await query(
      'UPDATE pedidos SET status = $1, atualizado_em = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );

    // Log da mudança
    await query(
      `INSERT INTO logs (pedido_id, acao, status_anterior, status_novo, descricao, ip_origem)
       VALUES ($1, 'status_alterado', $2, $3, $4, $5)`,
      [id, statusAnterior, status, observacao || `Status alterado de ${statusAnterior} para ${status}`, req.ip]
    );

    // Atualiza stats do cliente
    await atualizarEstatisticasCliente(pedidoAtual.rows[0].telefone);

    return res.json({
      sucesso: true,
      mensagem: 'Status atualizado com sucesso',
      pedido: resultado.rows[0]
    });
  } catch (err) {
    console.error('Erro ao atualizar status:', err);
    return res.status(500).json({ erro: 'Erro interno ao atualizar status' });
  }
};

module.exports = { criarPedido, listarPedidos, buscarPedido, atualizarStatus };
