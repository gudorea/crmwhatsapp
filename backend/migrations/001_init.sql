-- ============================================================
-- CRM WhatsApp - Migração inicial
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de clientes
CREATE TABLE IF NOT EXISTS clientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(255) NOT NULL,
    telefone VARCHAR(20) NOT NULL UNIQUE,
    total_pedidos INTEGER DEFAULT 0,
    total_gasto NUMERIC(12, 2) DEFAULT 0,
    ticket_medio NUMERIC(12, 2) DEFAULT 0,
    ultimo_pedido TIMESTAMP,
    observacoes TEXT,
    criado_em TIMESTAMP DEFAULT NOW(),
    atualizado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id UUID REFERENCES clientes(id) ON DELETE SET NULL,
    nome_cliente VARCHAR(255) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    produto VARCHAR(255) NOT NULL,
    id_produto VARCHAR(100),
    codigo_produto VARCHAR(100),
    cor VARCHAR(100),
    tamanho VARCHAR(50),
    quantidade INTEGER NOT NULL DEFAULT 1,
    valor_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
    forma_entrega VARCHAR(100),
    endereco TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'aguardando_vendedor',
    origem VARCHAR(100) DEFAULT 'agente_whatsapp_avisa',
    observacao TEXT,
    data_pedido TIMESTAMP,
    criado_em TIMESTAMP DEFAULT NOW(),
    atualizado_em TIMESTAMP DEFAULT NOW(),
    CONSTRAINT status_valido CHECK (status IN (
        'novo_pedido',
        'aguardando_vendedor',
        'em_separacao',
        'saiu_para_entrega',
        'finalizado',
        'cancelado'
    ))
);

-- Tabela de logs
CREATE TABLE IF NOT EXISTS logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID REFERENCES pedidos(id) ON DELETE CASCADE,
    acao VARCHAR(100) NOT NULL,
    status_anterior VARCHAR(50),
    status_novo VARCHAR(50),
    descricao TEXT,
    ip_origem VARCHAR(50),
    criado_em TIMESTAMP DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_pedidos_status ON pedidos(status);
CREATE INDEX IF NOT EXISTS idx_pedidos_telefone ON pedidos(telefone);
CREATE INDEX IF NOT EXISTS idx_pedidos_criado_em ON pedidos(criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_clientes_telefone ON clientes(telefone);
CREATE INDEX IF NOT EXISTS idx_logs_pedido_id ON logs(pedido_id);

-- Função para atualizar campo atualizado_em automaticamente
CREATE OR REPLACE FUNCTION atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
CREATE TRIGGER trigger_pedidos_atualizado_em
    BEFORE UPDATE ON pedidos
    FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();

CREATE TRIGGER trigger_clientes_atualizado_em
    BEFORE UPDATE ON clientes
    FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();

-- Dados de exemplo (remova em produção se quiser)
INSERT INTO clientes (nome, telefone, total_pedidos, total_gasto, ticket_medio, ultimo_pedido, observacoes) VALUES
('Maria Silva', '5579999990001', 3, 450.00, 150.00, NOW() - INTERVAL '2 days', 'Cliente VIP, prefere entrega em casa'),
('João Santos', '5579999990002', 1, 89.90, 89.90, NOW() - INTERVAL '5 days', NULL),
('Ana Oliveira', '5579999990003', 2, 320.00, 160.00, NOW() - INTERVAL '1 day', 'Mora no condomínio Exemplo')
ON CONFLICT (telefone) DO NOTHING;

INSERT INTO pedidos (cliente_id, nome_cliente, telefone, produto, codigo_produto, cor, tamanho, quantidade, valor_total, forma_entrega, endereco, status, origem, observacao, data_pedido)
SELECT c.id, 'Maria Silva', '5579999990001', 'Camiseta Básica Premium', 'CAM-001', 'Branco', 'M', 2, 150.00, 'entrega', 'Rua das Flores, 123 - Centro', 'aguardando_vendedor', 'agente_whatsapp_avisa', 'Urgente!', NOW() - INTERVAL '2 hours'
FROM clientes c WHERE c.telefone = '5579999990001';

INSERT INTO pedidos (cliente_id, nome_cliente, telefone, produto, codigo_produto, cor, tamanho, quantidade, valor_total, forma_entrega, endereco, status, origem, data_pedido)
SELECT c.id, 'João Santos', '5579999990002', 'Tênis Casual', 'TEN-042', 'Preto', '42', 1, 289.90, 'retirada', NULL, 'em_separacao', 'agente_whatsapp_avisa', NOW() - INTERVAL '1 day'
FROM clientes c WHERE c.telefone = '5579999990002';

INSERT INTO pedidos (cliente_id, nome_cliente, telefone, produto, codigo_produto, cor, tamanho, quantidade, valor_total, forma_entrega, endereco, status, origem, data_pedido)
SELECT c.id, 'Ana Oliveira', '5579999990003', 'Calça Jeans Skinny', 'CAL-038', 'Azul', '38', 1, 189.90, 'entrega', 'Av. Principal, 456 - Bairro Novo', 'saiu_para_entrega', 'agente_whatsapp_avisa', NOW() - INTERVAL '3 hours'
FROM clientes c WHERE c.telefone = '5579999990003';

INSERT INTO pedidos (cliente_id, nome_cliente, telefone, produto, codigo_produto, cor, tamanho, quantidade, valor_total, forma_entrega, endereco, status, origem, data_pedido)
SELECT c.id, 'Maria Silva', '5579999990001', 'Vestido Floral', 'VES-015', 'Rosa', 'P', 1, 220.00, 'entrega', 'Rua das Flores, 123 - Centro', 'finalizado', 'agente_whatsapp_avisa', NOW() - INTERVAL '7 days'
FROM clientes c WHERE c.telefone = '5579999990001';
