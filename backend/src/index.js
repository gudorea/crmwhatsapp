require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const pedidosRouter = require('./routes/pedidos');
const clientesRouter = require('./routes/clientes');
const dashboardRouter = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 3001;

// Segurança
app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'X-Api-Key', 'Authorization']
}));

// Rate limiting geral
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 500,
  message: { erro: 'Muitas requisições. Tente novamente em breve.' }
});
app.use(limiter);

// Rate limiting específico para criação de pedidos (anti-spam)
const pedidoLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 60,
  message: { erro: 'Limite de criação de pedidos atingido.' }
});

// Logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Trust proxy (para VPS atrás de nginx)
app.set('trust proxy', 1);

// Health check
app.get('/health', async (req, res) => {
  try {
    const { pool } = require('./db');
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      versao: '1.0.0',
      banco: 'conectado'
    });
  } catch (err) {
    res.status(503).json({ status: 'erro', banco: 'desconectado', erro: err.message });
  }
});

// Rotas
app.use('/api/pedidos', pedidoLimiter, pedidosRouter);
app.use('/api/clientes', clientesRouter);
app.use('/api/dashboard', dashboardRouter);

// 404
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

// Start
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 CRM WhatsApp Backend rodando na porta ${PORT}`);
  console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health: http://localhost:${PORT}/health`);
});

module.exports = app;
