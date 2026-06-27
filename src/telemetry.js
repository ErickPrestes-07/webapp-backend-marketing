require('dotenv').config();

const appInsights = require('applicationinsights');

function diagnoseConnectionString(connectionString) {
  const value = (connectionString || '').trim();

  if (!value) {
    return { valid: false, reason: 'APPLICATIONINSIGHTS_CONNECTION_STRING nao definida' };
  }

  if (/^['"].*['"]$/.test(value)) {
    return { valid: false, reason: 'remova aspas ao redor do valor no .env' };
  }

  if (/xxxxxx|your_|placeholder|example/i.test(value)) {
    return { valid: false, reason: 'valor placeholder detectado; use a connection string real do portal Azure' };
  }

  if (/Endpoint=sb:\/\//i.test(value)) {
    return { valid: false, reason: 'esta string parece ser do Service Bus, nao do Application Insights' };
  }

  if (!/InstrumentationKey=/i.test(value)) {
    return { valid: false, reason: 'connection string invalida: falta InstrumentationKey=' };
  }

  if (!/IngestionEndpoint=/i.test(value)) {
    return { valid: false, reason: 'connection string invalida: falta IngestionEndpoint=' };
  }

  return { valid: true, reason: 'connection string com formato valido' };
}

const connectionString = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;
const diagnosis = diagnoseConnectionString(connectionString);
const enabled = diagnosis.valid;

if (enabled) {
  appInsights
    .setup(connectionString)
    .setAutoCollectRequests(true)
    .setAutoCollectExceptions(true)
    .setAutoCollectDependencies(true)
    .setAutoCollectPerformance(true)
    .start();
  console.log('Application Insights ativado - telemetria sendo enviada para Azure');
} else {
  console.warn(`Application Insights desativado: ${diagnosis.reason}`);
}

function getClient() {
  return enabled ? appInsights.defaultClient : null;
}

function trackAlertSimulation(type, req) {
  const client = getClient();
  if (!client) return;

  try {
    client.trackEvent({
      name: 'AlertSimulationTriggered',
      properties: {
        type,
        source: 'frontend',
        path: req.path,
        userAgent: req.get('user-agent') || 'unknown'
      }
    });
    client.flush();
  } catch (error) {
    console.error('Falha ao registrar evento de alerta:', error.message);
  }
}

function trackServerException(err, req) {
  const client = getClient();
  if (!client) return;

  try {
    client.trackException({
      exception: err,
      properties: {
        path: req?.path,
        method: req?.method
      }
    });
    client.flush();
  } catch (error) {
    console.error('Falha ao registrar excecao no Application Insights:', error.message);
  }
}

module.exports = {
  enabled,
  diagnosis,
  trackAlertSimulation,
  trackServerException
};
