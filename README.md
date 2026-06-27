# Sistema de Matriculas PUCPR - Arquitetura Cloud

API Node.js para o projeto de Arquitetura Cloud do Sistema de Matriculas PUCPR, preparada para deploy no Azure App Service e integracao com Azure SQL Database via Managed Identity.

## Resumo

| Item | Definicao |
| --- | --- |
| Plataforma | Microsoft Azure |
| Runtime | Node.js 18 |
| Banco | Azure SQL Database |
| Escopo | 10.000 alunos ativos |
| Pico esperado | 1.000 requisicoes simultaneas |

## Componentes

- Azure App Service: `app-pucpr-matriculas`
- Azure SQL Database: `sql-pucpr-matriculas`
- Azure Key Vault: `kv-pucpr-matriculas`
- Azure Monitor e Log Analytics: `log-pucpr-matriculas`
- Action Group: `ag-pucpr-matriculas`

## Como executar localmente

```bash
npm install
copy .env.example .env
npm run dev
```

Edite `.env` com o servidor e o banco SQL corretos. Em producao no App Service, a autenticacao usa Managed Identity.

## Endpoints

| Metodo | Endpoint | Descricao |
| --- | --- | --- |
| GET | `/health` | Verifica aplicacao e banco |
| GET | `/api/matriculas` | Lista matriculas com filtros opcionais |
| GET | `/api/matriculas/:id` | Busca matricula por ID |
| POST | `/api/matriculas` | Cria matricula |
| PUT | `/api/matriculas/:id` | Atualiza status |
| DELETE | `/api/matriculas/:id` | Remove matricula |

Exemplo de criacao:

```json
{
  "alunoNome": "Maria Silva",
  "alunoEmail": "maria.silva@pucpr.br",
  "cursoId": 1,
  "cursoNome": "Engenharia de Software",
  "periodo": "2024-1",
  "anoLetivo": 2024
}
```

## Deploy no Azure App Service

Configure as variaveis de ambiente no App Service:

- `NODE_ENV=production`
- `PORT=8080`
- `SQL_SERVER=sql-pucpr-matriculas.database.windows.net`
- `SQL_DATABASE=db-matriculas`
- `SQL_ENCRYPT=true`
- `SQL_TRUST_SERVER_CERTIFICATE=false`

Depois habilite deploy continuo apontando para este repositorio e branch `main`.

## Documentacao

- [**Documentacao completa do projeto**](docs/projeto.md)
- [Arquitetura](docs/arquitetura.md)
- [Provisionamento](docs/provisionamento.md)
- [Seguranca](docs/seguranca.md)
- [API Reference](docs/api-reference.md)
- [Testes de Carga](docs/testes-carga.md)
- [Configurar alertas Azure](docs/configurar-alertas-azure.md)
