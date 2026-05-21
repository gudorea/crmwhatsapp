const { query } = require('../db');

// GET /api/clientes
const listarClientes = async (req, res) => {
  try {
    const { busca, pagina = 1, limite = 50 } = req.query;
    const offset = (parseInt(pagina) - 1) * parseInt(limite);

    let whereClause = '';
    let params = [];

    if (busca) {
      whereClause = 'WHERE nome ILIKE $1 OR telefone ILIKE $1';
      params.push(`%${busca}%`);
    }

    const [clientes, total] = await Promise.all([
      query(
        `SELECT * FROM clientes ${whereClause}
         ORDER BY ultimo_pedido DESC NULLS LAST
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, parseInt(limite), offset]
      ),
      query(`SELECT COUNT(*) FROM clientes ${whereClause}`, params)
    ]);

    return res.json({
      clientes: clientes.rows,
      total: parseInt(total.rows[0].count),
      pagina: parseInt(pagina),
      limite: parseInt(limite),
      totalPaginas: Math.ceil(parseInt(total.rows[0].count) / parseInt(limite))
    });
  } catch (err) {
    console.error('Erro ao listar clientes:', err);
    return res.status(500).json({ erro: 'Erro interno ao listar clientes' });
  }
};

// GET /api/clientes/:telefone
const buscarClientePorTelefone = async (req, res) => {
  try {
    const { telefone } = req.params;
    const telefoneLimpo = telefone.replace(/\D/g, '');

    const cliente = await query(
      'SELECT * FROM clientes WHERE telefone = $1',
      [telefoneLimpo]
    );

    if (cliente.rows.length === 0) {
      return res.status(404).json({ erro: 'Cliente não encontrado' });
    }

    const pedidos = await query(
      `SELECT * FROM pedidos WHERE telefone = $1 ORDER BY criado_em DESC`,
      [telefoneLimpo]
    );

    return res.json({
      ...cliente.rows[0],
      pedidos: pedidos.rows
    });
  } catch (err) {
    console.error('Erro ao buscar cliente:', err);
    return res.status(500).json({ erro: 'Erro interno ao buscar cliente' });
  }
};

// PATCH /api/clientes/:telefone/observacoes
const atualizarObservacoes = async (req, res) => {
  try {
    const { telefone } = req.params;
    const { observacoes } = req.body;
    const telefoneLimpo = telefone.replace(/\D/g, '');

    const resultado = await query(
      'UPDATE clientes SET observacoes = $1, atualizado_em = NOW() WHERE telefone = $2 RETURNING *',
      [observacoes, telefoneLimpo]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Cliente não encontrado' });
    }

    return res.json({ sucesso: true, cliente: resultado.rows[0] });
  } catch (err) {
    console.error('Erro ao atualizar observações:', err);
    return res.status(500).json({ erro: 'Erro interno' });
  }
};

module.exports = { listarClientes, buscarClientePorTelefone, atualizarObservacoes };
