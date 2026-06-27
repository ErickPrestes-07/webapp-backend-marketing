const sql = require('mssql');

let poolPromise;

function buildConfig() {
  const missingVars = ['SQL_SERVER', 'SQL_DATABASE'].filter((name) => !process.env[name]);

  if (missingVars.length) {
    throw new Error(`Variaveis obrigatorias ausentes: ${missingVars.join(', ')}`);
  }

  return {
    server: process.env.SQL_SERVER,
    database: process.env.SQL_DATABASE,
    options: {
      encrypt: process.env.SQL_ENCRYPT !== 'false',
      trustServerCertificate: process.env.SQL_TRUST_SERVER_CERTIFICATE === 'true'
    },
    authentication: {
      type: 'azure-active-directory-msi-app-service'
    },
    pool: {
      max: 20,
      min: 0,
      idleTimeoutMillis: 30000
    }
  };
}

function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(buildConfig())
      .connect()
      .then((pool) => {
        console.log('Conectado ao SQL Server');
        return pool;
      })
      .catch((err) => {
        console.error('Erro na conexao com SQL Server:', err.message);
        throw err;
      });
  }

  return poolPromise;
}

module.exports = { sql, getPool };
