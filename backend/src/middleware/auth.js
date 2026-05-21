const apiKeyAuth = (req, res, next) => {
  // Rotas públicas do n8n precisam de API key
  const apiKey = req.headers['x-api-key'] || req.query.api_key;

  if (!process.env.API_KEY) {
    // Se não configurou API key, libera (dev mode)
    return next();
  }

  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(401).json({
      erro: 'API Key inválida ou ausente',
      dica: 'Envie o header X-Api-Key com a chave correta'
    });
  }

  next();
};

const optionalApiKeyAuth = (req, res, next) => {
  // Para rotas do frontend - sem autenticação obrigatória por enquanto
  next();
};

module.exports = { apiKeyAuth, optionalApiKeyAuth };
