# 📦 CRM WhatsApp

CRM simples e rápido para lojistas acompanharem pedidos gerados pelo agente vendedor do WhatsApp (via n8n + AVISA API).

---

## 🗂️ Estrutura do Projeto

```
crm-whatsapp/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Lógica de negócio
│   │   ├── routes/          # Endpoints REST
│   │   ├── middleware/      # Auth, rate limit
│   │   └── db/              # Conexão PostgreSQL
│   ├── migrations/          # SQL de criação das tabelas
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Sidebar, StatusBadge, Layout
│   │   ├── pages/           # Dashboard, Pedidos, Kanban, Clientes
│   │   └── utils/           # API client, formatadores
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🚀 Instalação em VPS (Docker)

### 1. Pré-requisitos

```bash
# Instalar Docker e Docker Compose
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker
```

### 2. Clonar / Copiar o projeto

```bash
mkdir crm-whatsapp && cd crm-whatsapp
# Copie todos os arquivos do projeto para este diretório
```

### 3. Configurar variáveis de ambiente

```bash
cp .env.example .env
nano .env
```

Edite os valores no `.env`:

```env
POSTGRES_PASSWORD=sua_senha_forte_aqui
JWT_SECRET=segredo_jwt_longo_aleatorio
API_KEY=chave_que_o_n8n_vai_usar
CORS_ORIGIN=https://seudominio.com.br
VITE_API_URL=https://seudominio.com.br/api  # ou http://IP:3001
```

### 4. Subir os containers

```bash
docker compose up -d --build
```

### 5. Verificar se está rodando

```bash
docker compose ps
curl http://localhost:3001/health
```

Acesse o frontend em: **http://IP_DA_VPS:3000**

---

## 🔗 Configurar o n8n

No seu workflow do n8n, após o cliente confirmar a compra, adicione um nó **HTTP Request**:

- **Method:** `POST`
- **URL:** `http://IP_DA_VPS:3001/api/pedidos`
- **Headers:**
  - `Content-Type: application/json`
  - `X-Api-Key: [valor do API_KEY do seu .env]`
- **Body (JSON):**

```json
{
  "nome_cliente": "{{ $json.nome_cliente }}",
  "telefone": "{{ $json.telefone }}",
  "produto": "{{ $json.produto }}",
  "id_produto": "{{ $json.id_produto }}",
  "codigo_produto": "{{ $json.codigo_produto }}",
  "cor": "{{ $json.cor }}",
  "tamanho": "{{ $json.tamanho }}",
  "quantidade": "{{ $json.quantidade }}",
  "valor_total": "{{ $json.valor_total }}",
  "forma_entrega": "{{ $json.forma_entrega }}",
  "endereco": "{{ $json.endereco }}",
  "observacao": "{{ $json.observacao }}",
  "data_pedido": "{{ $now.toISO() }}"
}
```

> **Nota:** O campo `status` é sempre sobrescrito para `aguardando_vendedor` ao chegar no CRM, independente do que for enviado.

---

## 📡 Endpoints da API

### Pedidos

| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| POST | `/api/pedidos` | Criar pedido (n8n) | API Key |
| GET | `/api/pedidos` | Listar pedidos | Não |
| GET | `/api/pedidos/:id` | Detalhes do pedido | Não |
| PATCH | `/api/pedidos/:id/status` | Atualizar status | Não |

**Parâmetros de filtro (GET /api/pedidos):**
- `status` — filtrar por status
- `busca` — busca por nome, produto ou código
- `telefone` — filtrar por telefone
- `pagina` — número da página (padrão: 1)
- `limite` — itens por página (padrão: 50)

### Clientes

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/clientes` | Listar clientes |
| GET | `/api/clientes/:telefone` | Detalhes + histórico |
| PATCH | `/api/clientes/:telefone/observacoes` | Salvar observações |

### Dashboard

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/dashboard` | Resumo geral |

### Health Check

```bash
GET /health
```

---

## 📊 Status dos Pedidos

| Status | Descrição |
|--------|-----------|
| `novo_pedido` | Pedido recém criado |
| `aguardando_vendedor` | Padrão ao receber do n8n |
| `em_separacao` | Vendedor está separando |
| `saiu_para_entrega` | Saiu para entrega |
| `finalizado` | Entregue e concluído |
| `cancelado` | Pedido cancelado |

---

## 🗄️ Banco de Dados

### Tabelas

**clientes**
- id, nome, telefone (único), total_pedidos, total_gasto, ticket_medio, ultimo_pedido, observacoes

**pedidos**
- id, cliente_id, nome_cliente, telefone, produto, id_produto, codigo_produto, cor, tamanho, quantidade, valor_total, forma_entrega, endereco, status, origem, observacao, data_pedido, criado_em, atualizado_em

**logs**
- id, pedido_id, acao, status_anterior, status_novo, descricao, ip_origem, criado_em

---

## 🔧 Comandos úteis

```bash
# Ver logs em tempo real
docker compose logs -f

# Ver logs só do backend
docker compose logs -f backend

# Reiniciar apenas o backend
docker compose restart backend

# Acessar o banco de dados
docker compose exec postgres psql -U crmuser -d crmwhatsapp

# Backup do banco
docker compose exec postgres pg_dump -U crmuser crmwhatsapp > backup.sql

# Restaurar backup
cat backup.sql | docker compose exec -T postgres psql -U crmuser -d crmwhatsapp

# Parar tudo
docker compose down

# Parar e apagar volumes (CUIDADO: apaga os dados)
docker compose down -v
```

---

## 🌐 Configurar domínio com Nginx (opcional)

Se quiser usar um domínio com HTTPS, instale o Nginx e Certbot:

```bash
sudo apt install nginx certbot python3-certbot-nginx

sudo nano /etc/nginx/sites-available/crm
```

```nginx
server {
    server_name seudominio.com.br;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/crm /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d seudominio.com.br
```

---

## 🛠️ Desenvolvimento local (sem Docker)

```bash
# Backend
cd backend
npm install
cp ../.env.example .env  # Configure DATABASE_URL para seu postgres local
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

---

## 📝 Regras de Negócio

- Todo pedido recebido do n8n entra como `aguardando_vendedor`
- Se o telefone já existir, atualiza o nome do cliente
- Se for telefone novo, cria um novo cliente automaticamente
- Estatísticas do cliente (total gasto, ticket médio) são calculadas apenas de pedidos `finalizados`
- Total de pedidos conta tudo exceto `cancelados`
- Toda mudança de status gera um registro em `logs`

---

## 📄 Licença

MIT — use à vontade!
