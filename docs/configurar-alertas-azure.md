# Configurar alertas e e-mail no Azure

## 1. Connection string no projeto

No `.env` e no App Service, configure:

```env
APPLICATIONINSIGHTS_CONNECTION_STRING=InstrumentationKey=...;IngestionEndpoint=...;LiveEndpoint=...;ApplicationId=...
```

Valide localmente:

```bash
node scripts/validate-appinsights.js
npm start
```

## 2. Deploy do Action Group + alertas

No portal Azure:

1. Abra **Resource Group** `rg-pucpr-matriculas`
2. **Create** → pesquise **Template deployment**
3. **Build your own template in the editor**
4. Cole o conteudo de [infra/azure-alerts.json](../infra/azure-alerts.json)
5. Preencha os parametros:
   - `alertEmail`: `eprestesdeoliveira@gmail.com`
   - `appInsightsName`: nome do seu recurso Application Insights
   - `appServicePlanName`: nome do App Service Plan
6. Clique em **Review + create**

## 3. Confirmar o e-mail (obrigatorio)

Apos o deploy, o Azure envia um e-mail para `eprestesdeoliveira@gmail.com` pedindo confirmacao.

Sem essa confirmacao, **nenhum alerta chega por e-mail**.

## 4. Disparar teste

1. Suba o servidor: `npm start`
2. Abra `http://localhost:3000` → **Monitoramento**
3. Use o botao do alerta desejado:
   - **Disparar erro 5xx** → alerta do Application Insights
   - **Disparar CPU do banco** → alerta `alerta-cpu-banco`
   - **Disparar CPU do app** → alerta de CPU do App Service (melhor em producao)
4. Aguarde 2 a 5 minutos
5. Confira:
   - Application Insights → **Failures**
   - Monitor → **Alerts** → estado **Fired**
   - Caixa de entrada do Gmail (e spam)

## 5. Se o alerta nao disparar

| Verificacao | Onde |
| --- | --- |
| Telemetria chegando? | Application Insights → Live Metrics / Failures |
| E-mail confirmado? | Action groups → ag-pucpr-matriculas → Email receivers |
| Alerta no recurso certo? | Alert rule deve apontar para o Application Insights correto |
| CPU local nao dispara alerta de App Service | Teste CPU precisa rodar no App Service publicado |
