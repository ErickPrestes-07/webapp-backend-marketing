# Testes de Carga

Os testes usam Artillery e estao definidos em [tests/load-test.yml](../tests/load-test.yml).

## Executar

```bash
npm install -g artillery
artillery run tests/load-test.yml --output tests/results.json
artillery report tests/results.json --output tests/report.html
```

## Criterios de Aceite

| Metrica | Minimo Aceitavel | Ideal |
| --- | --- | --- |
| Latencia p95 | < 500 ms | < 200 ms |
| Taxa de erro | < 1% | 0% |
| Throughput | > 100 req/s | > 500 req/s |
| CPU | < 80% | < 60% |

## Evidencias

Inclua nesta secao os prints do relatorio HTML do Artillery e dos graficos do Azure Monitor apos a execucao em producao.
