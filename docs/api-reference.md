# API Reference

Base URL de producao:

```text
https://app-pucpr-matriculas.azurewebsites.net
```

## Health Check

`GET /health`

Retorna o estado da aplicacao e da conexao com o banco.

## Listar Matriculas

`GET /api/matriculas`

Filtros opcionais:

- `status`
- `periodo`
- `ano`

Exemplo:

```bash
curl "https://app-pucpr-matriculas.azurewebsites.net/api/matriculas?status=Pendente&periodo=2024-1"
```

## Buscar por ID

`GET /api/matriculas/{id}`

## Criar

`POST /api/matriculas`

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

## Atualizar Status

`PUT /api/matriculas/{id}`

```json
{
  "status": "Confirmada"
}
```

Valores aceitos: `Pendente`, `Confirmada`, `Cancelada`.

## Remover

`DELETE /api/matriculas/{id}`
