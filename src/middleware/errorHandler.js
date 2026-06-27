const { trackServerException } = require('../telemetry');

function errorHandler(err, req, res, next) {
  const timestamp = new Date().toISOString();
  console.error(JSON.stringify({
    timestamp,
    message: err.message || 'Erro inesperado',
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  }));

  const statusCode = err.statusCode || 500;
  const publicMessage = statusCode === 400 ? err.message || 'Requisicao invalida' : 'Erro interno do servidor';

  if (statusCode >= 500) {
    trackServerException(err, req);
  }

  res.status(statusCode).json({
    success: false,
    message: publicMessage,
    data: null,
    error: statusCode === 400 ? err.message : null
  });
}

module.exports = { errorHandler };