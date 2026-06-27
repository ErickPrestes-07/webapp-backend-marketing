require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { healthCheck } = require('./src/config/healthcheck');
const matriculasRoutes = require('./src/routes/matriculas');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', healthCheck);

// Rotas de teste/simulação de alertas na Azure
app.get('/simular-erro', (req, res) => {
  throw new Error('Erro simulado de teste (HTTP 500)');
});

app.get('/simular-cpu', (req, res) => {
  const duration = parseInt(req.query.seconds) || 10;
  const end = Date.now() + (duration * 1000);
  while (Date.now() < end) {
    Math.random() * Math.random();
  }
  res.json({ message: `Simulação de CPU de ${duration}s finalizada` });
});

app.use('/api/matriculas', matriculasRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'API Matriculas PUCPR',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      matriculas: '/api/matriculas'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Rota nao encontrada' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: 'Erro interno do servidor' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
