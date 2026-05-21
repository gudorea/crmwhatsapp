const express = require('express');
const router = express.Router();
const { criarPedido, listarPedidos, buscarPedido, atualizarStatus } = require('../controllers/pedidos');
const { apiKeyAuth } = require('../middleware/auth');

// POST /api/pedidos - usado pelo n8n (requer API key)
router.post('/', apiKeyAuth, criarPedido);

// GET /api/pedidos - listagem para o frontend
router.get('/', listarPedidos);

// GET /api/pedidos/:id - detalhe do pedido
router.get('/:id', buscarPedido);

// PATCH /api/pedidos/:id/status - atualiza status (Kanban)
router.patch('/:id/status', atualizarStatus);

module.exports = router;
