require('./src/telemetry');

const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const { enabled: appInsightsEnabled, diagnosis, trackAlertSimulation } = require('./src/telemetry');
const { healthCheck } = require('./src/config/healthcheck');
const matriculasRoutes = require('./src/routes/matriculas');
const { errorHandler } = require('./src/middleware/errorHandler');
const { simulationGuard } = require('./src/middleware/simulationGuard');
const { runCpuAppInBackground, runCpuSqlInBackground, isSqlJobRunning } = require('./src/simuladores/cpuJobs');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', healthCheck);

app.get('/api/monitoramento/status', (req, res) => {
  res.json({
    success: true,
    applicationInsights: appInsightsEnabled,
    telemetriaConfigurada: diagnosis,
    cpuSqlEmExecucao: isSqlJobRunning(),
    alertasDisponiveis: ['erro-5xx', 'cpu-sql', 'cpu-app'],
    message: appInsightsEnabled
      ? 'Telemetria ativa. Os testes abaixo serao refletidos no Azure Monitor.'
      : diagnosis.reason
  });
});

app.get('/simular-erro', simulationGuard, (req, res) => {
  trackAlertSimulation('erro-5xx', req);
  throw new Error('Erro simulado de teste (HTTP 500)');
});

app.get('/simular-cpu', simulationGuard, (req, res) => {
  const duration = parseInt(req.query.seconds, 10) || 30;
  const safeDuration = Number.isFinite(duration) && duration > 0 && duration <= 120 ? duration : 30;

  trackAlertSimulation('cpu-app', req);
  runCpuAppInBackground(safeDuration);

  res.json({
    success: true,
    target: 'app-service',
    message: `Simulacao de CPU do app iniciada em segundo plano por ${safeDuration}s`,
    durationSeconds: safeDuration,
    background: true
  });
});

app.get('/simular-cpu-sql', simulationGuard, async (req, res, next) => {
  const duration = parseInt(req.query.seconds, 10) || 60;
  const workers = parseInt(req.query.workers, 10) || 4;
  const safeDuration = Number.isFinite(duration) && duration > 0 && duration <= 180 ? duration : 60;
  const safeWorkers = Number.isFinite(workers) && workers > 0 && workers <= 8 ? workers : 4;

  if (isSqlJobRunning()) {
    return res.status(409).json({
      success: false,
      message: 'Ja existe uma simulacao de CPU do SQL em andamento. Aguarde a conclusao.'
    });
  }

  trackAlertSimulation('cpu-sql', req);

  res.json({
    success: true,
    target: 'sql-database',
    alertaRelacionado: 'alerta-cpu-banco',
    message: `Simulacao de CPU do SQL iniciada em segundo plano por ${safeDuration}s`,
    durationSeconds: safeDuration,
    workers: safeWorkers,
    background: true
  });

  try {
    await runCpuSqlInBackground({
      durationSeconds: safeDuration,
      workers: safeWorkers
    });
    console.log(`Simulacao de CPU do SQL finalizada (${safeDuration}s, ${safeWorkers} workers)`);
  } catch (error) {
    console.error('Erro na simulacao de CPU do SQL:', error.message);
  }
});

app.use('/api/matriculas', matriculasRoutes);

app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'API Matriculas PUCPR',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      matriculas: '/api/matriculas'
    }
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Rota nao encontrada' });
});

app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}

module.exports = app;
