# Provisionamento Azure

## Recursos

| Recurso | Nome |
| --- | --- |
| Resource Group | `rg-pucpr-matriculas` |
| App Service | `app-pucpr-matriculas` |
| SQL Server | `sql-pucpr-matriculas` |
| SQL Database | `db-matriculas` |
| Key Vault | `kv-pucpr-matriculas` |
| Log Analytics | `log-pucpr-matriculas` |

## Banco de Dados

Execute o script [sql/schema.sql](../sql/schema.sql) no Azure Query Editor ou por ferramenta SQL autorizada.

## App Service

Configuracoes esperadas:

- Runtime Node.js 18.
- HTTPS Only ativado.
- Managed Identity habilitada.
- Variaveis de ambiente configuradas conforme `.env.example`.
- Deploy continuo conectado ao GitHub.

## Validacao

```bash
curl https://app-pucpr-matriculas.azurewebsites.net/health
```

Resposta esperada:

```json
{
  "status": "healthy",
  "database": "connected",
  "test": 1
}
```
