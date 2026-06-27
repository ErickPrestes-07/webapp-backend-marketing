# Arquitetura

## Visao Geral

```mermaid
flowchart TB
    User([Usuario]) -->|HTTPS| AS[App Service Node.js 18]
    AS -->|Managed Identity| SQL[(Azure SQL Database P2)]
    AS -->|Secrets e configuracoes| KV[Azure Key Vault]
    AS -->|Telemetria| LOG[Log Analytics]
    SQL -->|Metricas e logs| LOG
    LOG --> AL[Azure Monitor Alerts]
```

## Decisoes Tecnicas

| Decisao | Justificativa |
| --- | --- |
| App Service Standard S1 | Deploy gerenciado, HTTPS nativo e escala simples |
| Azure SQL P2 | 250 DTUs para absorver carga academica sazonal |
| Managed Identity | Remove senhas do codigo e reduz risco operacional |
| Key Vault | Centraliza secrets e facilita rotacao |
| Monitor e alertas | Permite resposta a CPU alta, erros 5xx e indisponibilidade |

## Requisitos Nao Funcionais

- Latencia p95 menor que 500 ms nos cenarios principais.
- Taxa de erro menor que 1% durante teste de carga.
- HTTPS obrigatorio e TLS 1.2+.
- Banco criptografado com TDE.
