const express = require('express');
const router = express.Router();
const { listarClientes, buscarClientePorTelefone, atualizarObservacoes } = require('../controllers/clientes');

router.get('/', listarClientes);
router.get('/:telefone', buscarClientePorTelefone);
router.patch('/:telefone/observacoes', atualizarObservacoes);

module.exports = router;
