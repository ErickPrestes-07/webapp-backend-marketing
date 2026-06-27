require('dotenv').config();
const path = require('path');
const fs = require('fs');
const { getPool } = require('../src/config/database');

async function run() {
  const schemaPath = path.join(__dirname, '..', 'sql', 'schema.sql');
  const sqlText = fs.readFileSync(schemaPath, 'utf8');
  const pool = await getPool();
  console.log('Conectado ao SQL Server. Executando script...');
  const request = pool.request();
  await request.batch(sqlText);
  console.log('Script executado com sucesso. Tabela Matriculas criada ou verificada.');
  await pool.close();
}

run().catch((err) => {
  console.error('Erro ao executar script:', err.message);
  process.exit(1);
});
