const { getPool } = require('./database');

async function healthCheck(req, res) {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT 1 AS test');

    res.json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString(),
      test: result.recordset[0].test
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
}

module.exports = { healthCheck };
