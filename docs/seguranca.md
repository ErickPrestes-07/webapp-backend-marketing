# Seguranca

## Controles Implementados

| Camada | Controle |
| --- | --- |
| Transporte | HTTPS obrigatorio e TLS 1.2+ |
| Identidade | Managed Identity no App Service |
| Autorizacao | RBAC com principio do menor privilegio |
| Secrets | Azure Key Vault |
| Dados | Transparent Data Encryption no Azure SQL |
| Rede | VNet, NSG e regras restritivas de acesso |
| Observabilidade | Alertas para CPU alta e erros 5xx |

## Boas Praticas

- Nao versionar `.env`.
- Usar variaveis de ambiente no App Service.
- Revisar permissoes RBAC periodicamente.
- Manter acesso publico ao SQL restrito ao necessario para a aplicacao.
