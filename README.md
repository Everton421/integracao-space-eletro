# API Bling Space

API de integração entre o [Bling ERP](https://www.bling.com.br) e o ERP interno da **Space Eletro**. O sistema sincroniza automaticamente o estoque de produtos do ERP local para o Bling via API REST v3.

## Funcionalidades

- **Autenticação OAuth 2.0** com a API do Bling (fluxo de código de autorização + refresh token)
- **Vinculação de produtos** entre o ERP local e o Bling por código
- **Sincronização de estoque** enviando saldos do banco local para o Bling (`POST /estoques`)
- **Sincronização automática** via cron job (configurável, padrão: a cada minuto)
- **Dashboard web** para gerenciar vinculações, enviar estoque manualmente e visualizar saldos por filial
- **Tratamento de rate-limit** com retry automático em HTTP 429

## Pré-requisitos

- [Node.js](https://nodejs.org/) (ES2020+)
- [MySQL](https://www.mysql.com/) (bancos de dados do ERP e da integração)
- Conta no [Bling API v3](https://developer.bling.com.br/) com `client_id` e `client_secret`

## Instalação

```bash
# Clone o repositório
git clone <url-do-repositorio>

# Instale as dependências
npm install
```

## Configuração

Crie um arquivo `.env` na raiz do projeto baseado no `.env.example`:

```bash
cp .env.example .env
```

### Variáveis de Ambiente

| Variável | Descrição | Exemplo |
|---|---|---|
| `PORT` | Porta do servidor | `8000` |
| `CLIENT_ID` | Client ID do Bling API | |
| `CLIENT_SECRET` | Client Secret do Bling API | |
| `BASE_URL` | URL base da API do Bling | `https://api.bling.com.br/Api/v3` |
| `HOST` | Host MySQL do ERP | `172.16.192.65` |
| `PORT_DB` | Porta MySQL do ERP | `3306` |
| `USER` | Usuário MySQL do ERP | `root` |
| `PASSWORD` | Senha MySQL do ERP | |
| `DB_ESTOQUE` | Banco de dados de estoque | `space_eletro_estoque` |
| `DB_VENDAS` | Banco de dados de vendas | `space_eletro_vendas` |
| `DB_PUBLICO` | Banco de dados de catálogo | `space_eletro_publico` |
| `DB_FINANCEIRO` | Banco de dados financeiro | `space_eletro_financeiro` |
| `HOST_API` | Host MySQL da integração | `172.16.192.65` |
| `DB_API` | Banco de dados da integração | `integracao_space` |
| `USER_API` | Usuário MySQL da integração | `root` |
| `PORT_DB_API` | Porta MySQL da integração | `3306` |
| `PASSWORD_API` | Senha MySQL da integração | |
| `ENVIAR_ESTOQUE` | Expressão cron para envio de estoque | `*/1 * * * *` |

## Uso

### Desenvolvimento

```bash
npm run dev
```

O servidor inicia em `http://localhost:8000` com hot-reload.

### Build

```bash
npm run build
```

Gera os arquivos compilados em `./dist/`.

### Produção (PM2)

```bash
pm2 start ecosystem.config.cjs
```

O PM2 gerencia o processo com auto-restart e limite de 1GB de memória.

## Endpoints da API

### Rotas HTML (Dashboard)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/` | Dashboard principal: vinculação de produtos e envio de estoque |
| `GET` | `/estoque-produtos` | Visualização de estoque por filial |
| `GET` | `/configuracoes` | Página de configurações com link de autorização do Bling |
| `GET` | `/callback` | Callback OAuth do Bling (redireciona após autorização) |

### Rotas da API

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/produtos` | Vincula produtos ao Bling. Body: `{ "code": 123 }` ou `{ "code": [123, 456] }` |
| `DELETE` | `/api/produtos/:codigo` | Remove vinculação de um produto pelo código |
| `POST` | `/send-inventory` | Envia estoque para o Bling. Body: `{ "code": 123 }` ou `{ "code": [123, 456] }` |
| `GET` | `/getProdutos` | Atalho para vinculação de produtos (equivale a POST `/api/produtos`) |

## Estrutura do Projeto

```
src/
├── server.ts                          # Ponto de entrada da aplicação
├── routes.ts                          # Definição de rotas HTTP
├── database/
│   └── databaseConfig.ts             # Configuração de conexões MySQL
├── Middlewares/
│   └── TokenMiddleware.ts            # Middleware de verificação/refresh do token
├── modules/
│   ├── authorization/                 # Módulo de autenticação OAuth
│   │   ├── controller/
│   │   │   └── token-controller.ts   # Callback OAuth e troca de código por token
│   │   └── data-acess/
│   │       └── tokenModelo.ts        # Operações de token no banco
│   ├── application-config/           # Módulo de configurações da integração
│   │   └── data-acess/
│   │       └── application-config-data-acess.ts
│   └── products/                     # Módulo de sincronização de produtos
│       ├── controller/
│       │   └── ProdutoController.ts
│       ├── data-acess/
│       │   ├── product-erp-data-acess/       # Queries no banco do ERP
│       │   └── product-application-data-acess/ # Queries no banco da integração
│       ├── services/
│       │   ├── vinculate-product.ts          # Vinculação de produtos
│       │   ├── send-inventory-sevice.ts      # Envio de estoque ao Bling
│       │   └── get-default-deposit.ts        # Depósito padrão no Bling
│       └── job/
│           └── send-inventory-job.ts         # Cron job de sincronização
├── shared/
│   ├── api.ts                        # Instância Axios configurada para o Bling
│   ├── interfaces/                   # Interfaces TypeScript
│   └── utils/                        # Utilitários (datas, delay, formatação)
└── Views/                            # Templates EJS (dashboard web)
    ├── index.ejs                     # Dashboard principal
    ├── estoque.ejs                   # Estoque por filial
    ├── configuracoes/
    │   └── index.ejs                # Página de configurações
    └── components/                   # Componentes compartilhados
        ├── navbar.ejs
        └── sidebar.ejs
```

## Banco de Dados

O projeto utiliza **5 bancos MySQL**:

### Banco de Integração (`integracao_space`)

| Tabela | Descrição |
|---|---|
| `tokens` | Armazena tokens OAuth (access e refresh token) |
| `produtos` | Vinculação entre produtos do ERP e do Bling |
| `depositos` | Depósito padrão do Bling |
| `config_bling` | Configurações da integração (flags de envio) |

### Bancos do ERP Local

| Banco | Tabelas Principais |
|---|---|
| `space_eletro_publico` | `cad_prod` (produtos), `tab_precos` (tabelas de preço), `fotos_prod` (fotos) |
| `space_eletro_estoque` | `prod_saldo` (saldo de estoque), `estoque_empresas` (estoque por filial) |
| `space_eletro_vendas` | `parametros` (parâmetros do sistema) |
| `space_eletro_financeiro` | Dados financeiros |

## Tecnologias

| Categoria | Tecnologia |
|---|---|
| Linguagem | TypeScript |
| Runtime | Node.js |
| Framework Web | Express.js |
| Template Engine | EJS |
| Banco de Dados | MySQL |
| HTTP Client | Axios |
| Agendamento | node-cron |
| Process Manager | PM2 |
| Frontend | Bootstrap 5, jQuery, Bootstrap Icons |
