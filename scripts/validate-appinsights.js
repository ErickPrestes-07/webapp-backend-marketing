require('dotenv').config();

const value = (process.env.APPLICATIONINSIGHTS_CONNECTION_STRING || '').trim();

function diagnose(connectionString) {
  if (!connectionString) {
    return { valid: false, reason: 'variavel vazia' };
  }

  if (/^['"].*['"]$/.test(connectionString)) {
    return { valid: false, reason: 'remova aspas ao redor do valor no .env' };
  }

  if (/xxxxxx|your_|placeholder|example/i.test(connectionString)) {
    return { valid: false, reason: 'parece um valor placeholder, nao a connection string real' };
  }

  if (/Endpoint=sb:\/\//i.test(connectionString)) {
    return { valid: false, reason: 'esta string parece ser do Service Bus, nao do Application Insights' };
  }

  const hasInstrumentationKey = /InstrumentationKey=/i.test(connectionString);
  const hasIngestionEndpoint = /IngestionEndpoint=/i.test(connectionString);

  if (!hasInstrumentationKey) {
    return { valid: false, reason: 'falta InstrumentationKey= na connection string' };
  }

  if (!hasIngestionEndpoint) {
    return { valid: false, reason: 'falta IngestionEndpoint= na connection string' };
  }

  return { valid: true, reason: 'formato aparentemente correto' };
}

const result = diagnose(value);
console.log(JSON.stringify({
  configured: Boolean(value),
  length: value.length,
  ...result
}, null, 2));

process.exit(result.valid ? 0 : 1);
