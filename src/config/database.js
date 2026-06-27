const sql = require('mssql');

let poolPromise;

function buildConfig() {
  const missingVars = ['SQL_SERVER', 'SQL_DATABASE'].filter((name) => !process.env[name]);

  if (missingVars.length) {
    throw new Error(`Variaveis obrigatorias ausentes: ${missingVars.join(', ')}`);
  }

  const config = {
    server: process.env.SQL_SERVER,
    database: process.env.SQL_DATABASE,
    options: {
      encrypt: process.env.SQL_ENCRYPT !== 'false',
      trustServerCertificate: process.env.SQL_TRUST_SERVER_CERTIFICATE === 'true'
    },
    pool: {
      max: 20,
      min: 0,
      idleTimeoutMillis: 30000
    }
  };

  // Se usuário e senha forem informados, usa autenticação SQL (local/desenvolvimento).
  // Caso contrário, usa Managed Identity (para produção no Azure App Service).
  if (process.env.SQL_USER && process.env.SQL_PASSWORD) {
    config.user = process.env.SQL_USER;
    config.password = process.env.SQL_PASSWORD;
  } else {
    config.authentication = {
      type: 'azure-active-directory-msi-app-service'
    };
  }

  return config;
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
