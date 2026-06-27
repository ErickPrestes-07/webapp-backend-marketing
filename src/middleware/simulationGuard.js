function simulationGuard(req, res, next) {
  if (process.env.NODE_ENV !== 'production') {
    return next();
  }

  if (process.env.ENABLE_ALERT_SIMULATION === 'true') {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Simulacoes de alerta desabilitadas em producao. Defina ENABLE_ALERT_SIMULATION=true temporariamente para testes.'
  });
}

module.exports = { simulationGuard };
