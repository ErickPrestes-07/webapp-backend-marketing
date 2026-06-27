# Documentação do Projeto — Sistema de Matrículas PUCPR

## O que é este projeto?

Este repositório contém o **Sistema de Matrículas PUCPR**, uma aplicação desenvolvida no contexto de **Arquitetura Cloud** (disciplina/projeto acadêmico da PUCPR). O sistema simula o fluxo de gestão de matrículas de alunos em um cenário real de nuvem, com foco na plataforma **Microsoft Azure**.

O objetivo principal é demonstrar uma arquitetura cloud completa: API REST em Node.js, banco relacional no Azure SQL, interface web para operação, integração assíncrona via fila de mensagens, observabilidade com Application Insights, alertas no Azure Monitor e testes de carga para validar requisitos não funcionais.

### Escopo de negócio

| Aspecto | Definição |
| --- | --- |
| Domínio | Gestão de matrículas de alunos |
| Público-alvo | ~10.000 alunos ativos |
| Pico esperado | ~1.000 requisições simultâneas |
| Plataforma | Microsoft Azure |
| Runtime | Node.js 18 |

---

## Visão geral da arquitetura

```mermaid
flowchart TB
    subgraph Cliente
        Browser[Interface Web]
        Postman[Postman / API clients]
    end

    subgraph Azure
        AS[App Service<br/>app-pucpr-matriculas]
        SQL[(Azure SQL Database<br/>db-matriculas)]
        KV[Key Vault<br/>kv-pucpr-matriculas]
        SB[Service Bus<br/>fila-matriculas]
        AI[Application Insights]
        MON[Azure Monitor + Alertas]
        LOG[Log Analytics<br/>log-pucpr-matriculas]
        AG[Action Group<br/>ag-pucpr-matriculas]
    end

    Browser -->|HTTPS| AS
    Postman -->|HTTPS| AS
    AS -->|Managed Identity / SQL Auth| SQL
    AS -->|Secrets| KV
    AS -->|Telemetria| AI
    SQL -->|Métricas| MON
    AI --> MON
    MON --> AG
    AI --> LOG

  subgraph Processamento assíncrono
        Prod[produtor.js] -->|envia mensagem| SB
        SB -->|consome mensagem| Cons[consumidor.js]
        Cons --> SQL
    end
```

### Decisões técnicas

| Decisão | Justificativa |
| --- | --- |
| **App Service Standard S1** | Deploy gerenciado, HTTPS nativo e escala simples |
| **Azure SQL P2** | 250 DTUs para absorver carga acadêmica sazonal |
| **Managed Identity** | Remove senhas do código em produção |
| **Key Vault** | Centraliza secrets e facilita rotação |
| **Application Insights + Monitor** | Telemetria, alertas de CPU e erros 5xx |
| **Service Bus** | Desacoplamento entre envio e persistência de matrículas |

### Requisitos não funcionais

- Latência p95 &lt; 500 ms nos cenários principais
- Taxa de erro &lt; 1% durante teste de carga
- HTTPS obrigatório e TLS 1.2+
- Banco criptografado com TDE (Transparent Data Encryption)

---

## Estrutura do repositório

```
Cloud-Computing/
├── server.js                 # Ponto de entrada da API Express
├── produtor.js               # Script que envia matrículas para o Service Bus
├── consumidor.js             # Script que consome a fila e grava no SQL
├── package.json              # Dependências e scripts npm
├── .env.example              # Modelo de variáveis de ambiente
│
├── public/                   # Frontend estático (SPA simples)
│   ├── index.html            # Interface de gestão e monitoramento
│   ├── app.js                # Lógica do frontend (fetch, filtros, alertas)
│   └── styles.css            # Estilos da interface
│
├── src/
│   ├── config/
│   │   ├── database.js       # Pool de conexão SQL (Managed Identity ou SQL Auth)
│   │   └── healthcheck.js    # Endpoint /health
│   ├── models/
│   │   └── matricula.js      # Camada de acesso a dados (CRUD)
│   ├── routes/
│   │   └── matriculas.js     # Rotas REST /api/matriculas
│   ├── middleware/
│   │   └── errorHandler.js   # Tratamento global de erros + telemetria
│   ├── simuladores/
│   │   └── cpuSql.js         # Simula carga de CPU no Azure SQL
│   └── telemetry.js          # Application Insights (setup e eventos)
│
├── sql/
│   └── schema.sql            # DDL da tabela Matriculas
│
├── scripts/
│   ├── create-matriculas-table.js   # Executa schema.sql no banco
│   └── validate-appinsights.js      # Valida connection string do App Insights
│
├── infra/
│   └── azure-alerts.json     # Template ARM: Action Group + alertas de métrica
│
├── tests/
│   └── load-test.yml         # Cenário de teste de carga (Artillery)
│
├── docs/                     # Documentação do projeto
│   ├── projeto.md            # Este arquivo
│   ├── arquitetura.md
│   ├── provisionamento.md
│   ├── seguranca.md
│   ├── api-reference.md
│   ├── testes-carga.md
│   └── configurar-alertas-azure.md
│
└── Matriculas_PUCPR.postman_collection.json   # Coleção Postman para testes
```

---

## Tecnologias e dependências

| Tecnologia | Uso |
| --- | --- |
| **Node.js 18** | Runtime da API e scripts |
| **Express 4** | Framework HTTP |
| **mssql** | Driver para Azure SQL Database |
| **@azure/service-bus** | Fila de mensagens assíncrona |
| **applicationinsights** | Telemetria para Azure Monitor |
| **helmet** | Headers de segurança HTTP |
| **cors** | Cross-Origin Resource Sharing |
| **dotenv** | Variáveis de ambiente em desenvolvimento |
| **Artillery** | Testes de carga (instalação global) |

### Scripts npm

| Comando | Descrição |
| --- | --- |
| `npm start` / `npm run dev` | Inicia o servidor Express na porta configurada (padrão 8080) |
| `npm run produtor` | Envia uma matrícula de teste para o Azure Service Bus |
| `npm run consumidor` | Inicia o consumidor da fila Service Bus |

---

## Recursos Azure

| Recurso | Nome sugerido | Função |
| --- | --- | --- |
| Resource Group | `rg-pucpr-matriculas` | Agrupa todos os recursos |
| App Service | `app-pucpr-matriculas` | Hospeda a API e o frontend |
| SQL Server | `sql-pucpr-matriculas` | Servidor do banco |
| SQL Database | `db-matriculas` | Armazena matrículas |
| Key Vault | `kv-pucpr-matriculas` | Secrets e configurações sensíveis |
| Log Analytics | `log-pucpr-matriculas` | Centralização de logs |
| Application Insights | (ex.: `appi-pucpr-matriculas`) | Telemetria da aplicação |
| Action Group | `ag-pucpr-matriculas` | Notificações por e-mail dos alertas |
| Service Bus | fila `fila-matriculas` | Processamento assíncrono |

---

## Backend — API REST

O servidor principal está em `server.js`. Ele carrega telemetria, middlewares de segurança, rotas da API, arquivos estáticos do frontend e endpoints de simulação para testes de alerta.

### Endpoints principais

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/` | Interface web (frontend) |
| `GET` | `/health` | Health check da aplicação e do banco |
| `GET` | `/api` | Informações da API e lista de endpoints |
| `GET` | `/api/matriculas` | Lista matrículas (com filtros e paginação) |
| `GET` | `/api/matriculas/:id` | Busca matrícula por ID |
| `POST` | `/api/matriculas` | Cria nova matrícula |
| `PUT` | `/api/matriculas/:id` | Atualiza status da matrícula |
| `DELETE` | `/api/matriculas/:id` | Remove matrícula |

### Endpoints de monitoramento e simulação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/monitoramento/status` | Status da telemetria (Application Insights) |
| `GET` | `/simular-erro` | Dispara erro HTTP 500 para testar alertas |
| `GET` | `/simular-cpu?seconds=30` | Simula carga de CPU no processo Node (até 120s) |
| `GET` | `/simular-cpu-sql?seconds=60&workers=4` | Executa queries pesadas no SQL (até 180s, até 8 workers) |

### Formato de requisição — criar matrícula

```json
POST /api/matriculas
{
  "nome": "Maria Silva",
  "email": "maria.silva@pucpr.br",
  "status": "ativo"
}
```

**Status válidos:** `ativo`, `inativo`, `pendente`, `confirmada`, `cancelada`

### Formato de requisição — atualizar status

```json
PUT /api/matriculas/1
{
  "status": "confirmada"
}
```

### Filtros na listagem

| Parâmetro | Descrição |
| --- | --- |
| `nome` | Busca parcial no nome (LIKE) |
| `status` | Filtra por status exato |
| `dataInicio` | Matrículas criadas a partir desta data |
| `dataFim` | Matrículas criadas até esta data |
| `page` | Página (padrão: 1) |
| `limit` | Itens por página (padrão: 10, máximo: 100) |

### Resposta padrão da API

```json
{
  "success": true,
  "message": "Matriculas listadas com sucesso",
  "data": [...],
  "pagination": { "page": 1, "limit": 10, "total": 42 },
  "error": null
}
```

---

## Banco de dados

O schema está em `sql/schema.sql`. A tabela principal é `Matriculas`:

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| `id` | INT (IDENTITY) | Chave primária |
| `nome` | NVARCHAR(100) | Nome do aluno |
| `email` | NVARCHAR(100) | E-mail do aluno |
| `status` | NVARCHAR(20) | Status da matrícula (padrão: `ativo`) |
| `dataCriacao` | DATETIME2 | Data/hora de criação (UTC) |

**Índices:** `IX_Matriculas_Status` e `IX_Matriculas_Nome` para otimizar consultas.

### Conexão com o banco

O módulo `src/config/database.js` suporta dois modos:

1. **Desenvolvimento local:** autenticação SQL com `SQL_USER` e `SQL_PASSWORD`
2. **Produção no Azure:** Managed Identity (`azure-active-directory-msi-app-service`) quando usuário/senha não estão definidos

O pool de conexões permite até 20 conexões simultâneas.

### Criar a tabela

```bash
node scripts/create-matriculas-table.js
```

Ou execute `sql/schema.sql` manualmente no Azure Query Editor.

---

## Frontend

A interface em `public/` é uma SPA (Single Page Application) servida estaticamente pelo Express.

### Funcionalidades

- **Dashboard de métricas:** total, ativos, inativos e pendentes
- **Listagem de matrículas:** tabela com filtros por nome, status e período
- **Paginação:** navegação entre páginas de resultados
- **Cadastro:** formulário para nova matrícula (nome, e-mail, status)
- **Ações:** alterar status e excluir matrículas (com confirmação)
- **Monitoramento:** painel para disparar testes de alerta no Azure
- **Status do sistema:** indicador de conexão com o banco via `/health`

### Painel de monitoramento

Permite testar os alertas configurados no Azure:

1. **Erro HTTP 5xx** — chama `/simular-erro`
2. **CPU do SQL** — chama `/simular-cpu-sql` (alerta `alerta-cpu-banco`)
3. **CPU do App Service** — chama `/simular-cpu` (efetivo principalmente em produção)

---

## Azure Service Bus (fluxo assíncrono)

Além da API REST síncrona, o projeto inclui um fluxo assíncrono com fila de mensagens.

### Produtor (`produtor.js`)

Envia uma mensagem de matrícula simulada para a fila `fila-matriculas`:

```json
{
  "idAluno": 1234,
  "nomeAluno": "Erick Felipe",
  "curso": "Análise e Desenvolvimento de Sistemas",
  "dataMatricula": "2026-06-27T12:00:00.000Z"
}
```

**Variáveis necessárias:** `SERVICEBUS_CONNECTION_STRING`, `QUEUE_NAME` (opcional)

### Consumidor (`consumidor.js`)

Escuta a fila, persiste os dados no SQL Server e confirma (`completeMessage`) ou abandona (`abandonMessage`) a mensagem em caso de erro.

> **Nota:** O consumidor usa um schema de colunas diferente do `schema.sql` principal (`IdAluno`, `NomeAluno`, `Curso`, `DataMatricula`). Isso indica um fluxo legado ou paralelo ao CRUD da API REST. Para uso integrado, alinhe o schema do consumidor com a tabela `Matriculas` atual.

---

## Telemetria e observabilidade

O módulo `src/telemetry.js` integra **Application Insights**:

- Coleta automática de requisições, exceções, dependências e performance
- Validação da connection string (detecta placeholders, strings do Service Bus, etc.)
- Eventos customizados para simulações de alerta (`AlertSimulationTriggered`)
- Rastreamento de exceções 5xx via `errorHandler`

### Configuração

```env
APPLICATIONINSIGHTS_CONNECTION_STRING=InstrumentationKey=...;IngestionEndpoint=...;...
```

Validar localmente:

```bash
node scripts/validate-appinsights.js
```

---

## Alertas Azure

O template ARM em `infra/azure-alerts.json` provisiona:

| Alerta | Métrica | Condição |
| --- | --- | --- |
| `alert-failed-requests-pucpr` | `requests/failed` (App Insights) | &gt; 0 em 5 min |
| `alert-cpu-alta-pucpr` | `CpuPercentage` (App Service Plan) | &gt; 80% em 5 min |

Também cria o **Action Group** `ag-pucpr-matriculas` com notificação por e-mail.

Guia completo de deploy e teste: [configurar-alertas-azure.md](configurar-alertas-azure.md)

---

## Testes de carga

O arquivo `tests/load-test.yml` define um cenário Artillery com:

| Fase | Duração | Taxa de chegada |
| --- | --- | --- |
| Warm up | 60s | 10 req/s |
| Ramp up | 120s | 10 → 100 req/s |
| Sustained load | 300s | 100 req/s |
| Peak load | 60s | 200 req/s |

**Cenários:** health check (20%), listar matrículas (50%), criar matrícula (30%)

```bash
npm install -g artillery
artillery run tests/load-test.yml --output tests/results.json
artillery report tests/results.json --output tests/report.html
```

Critérios de aceite: p95 &lt; 500 ms, erro &lt; 1%, throughput &gt; 100 req/s.

Detalhes: [testes-carga.md](testes-carga.md)

---

## Segurança

| Camada | Controle |
| --- | --- |
| Transporte | HTTPS obrigatório, TLS 1.2+ |
| Identidade | Managed Identity no App Service |
| Autorização | RBAC com menor privilégio |
| Secrets | Azure Key Vault |
| Dados | TDE no Azure SQL |
| Rede | VNet, NSG e regras restritivas |
| Aplicação | Helmet (headers HTTP), validação de entrada, limite de body JSON (1 MB) |

Detalhes: [seguranca.md](seguranca.md)

---

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `NODE_ENV` | Não | `production` ou `development` |
| `PORT` | Não | Porta do servidor (padrão: 8080) |
| `SQL_SERVER` | Sim | Host do Azure SQL |
| `SQL_DATABASE` | Sim | Nome do banco |
| `SQL_ENCRYPT` | Não | `true` (padrão) |
| `SQL_TRUST_SERVER_CERTIFICATE` | Não | `false` (padrão) |
| `SQL_USER` | Local | Usuário SQL (dev local) |
| `SQL_PASSWORD` | Local | Senha SQL (dev local) |
| `APPLICATIONINSIGHTS_CONNECTION_STRING` | Não | Telemetria Application Insights |
| `SERVICEBUS_CONNECTION_STRING` | Service Bus | Connection string do Service Bus |
| `QUEUE_NAME` | Não | Nome da fila (padrão: `fila-matriculas`) |

Modelo completo: `.env.example`

---

## Como executar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Configurar ambiente
copy .env.example .env
# Edite .env com SQL_SERVER, SQL_DATABASE, SQL_USER e SQL_PASSWORD

# 3. Criar tabela no banco
node scripts/create-matriculas-table.js

# 4. (Opcional) Validar Application Insights
node scripts/validate-appinsights.js

# 5. Iniciar servidor
npm run dev
```

Acesse `http://localhost:8080` para a interface web.

### Service Bus (opcional)

```bash
# Terminal 1 — consumidor
npm run consumidor

# Terminal 2 — produtor (envia uma mensagem)
npm run produtor
```

---

## Deploy no Azure App Service

1. Configure as variáveis de ambiente no App Service (sem `SQL_USER`/`SQL_PASSWORD` — usa Managed Identity)
2. Habilite **Managed Identity** no App Service
3. Conceda permissão de acesso ao SQL Database para a identidade
4. Configure deploy contínuo apontando para o branch `main`
5. Execute `sql/schema.sql` no banco de produção
6. Deploy do template de alertas (`infra/azure-alerts.json`)

Validação pós-deploy:

```bash
curl https://app-pucpr-matriculas.azurewebsites.net/health
```

Guia de provisionamento: [provisionamento.md](provisionamento.md)

---

## Documentação complementar

| Documento | Conteúdo |
| --- | --- |
| [README.md](../README.md) | Visão rápida e comandos essenciais |
| [arquitetura.md](arquitetura.md) | Diagrama e decisões arquiteturais |
| [provisionamento.md](provisionamento.md) | Recursos Azure e validação |
| [seguranca.md](seguranca.md) | Controles de segurança |
| [api-reference.md](api-reference.md) | Referência da API |
| [testes-carga.md](testes-carga.md) | Testes de performance |
| [configurar-alertas-azure.md](configurar-alertas-azure.md) | Alertas e e-mail no Azure Monitor |

---

## Coleção Postman

O arquivo `Matriculas_PUCPR.postman_collection.json` contém requisições prontas para testar os endpoints da API no ambiente de produção ou local.

---

## Resumo

Este projeto é uma **demonstração prática de arquitetura cloud na Azure** para um sistema de matrículas universitárias. Ele cobre:

- API REST completa com CRUD de matrículas
- Interface web para operação e testes de monitoramento
- Persistência em Azure SQL com Managed Identity
- Processamento assíncrono via Azure Service Bus
- Observabilidade com Application Insights
- Alertas automatizados no Azure Monitor
- Testes de carga com Artillery
- Documentação de arquitetura, segurança e provisionamento

O foco acadêmico está em mostrar como componentes cloud se integram para atender requisitos funcionais (gestão de matrículas) e não funcionais (performance, disponibilidade, segurança e observabilidade) em escala universitária.
