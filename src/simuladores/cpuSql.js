const { getPool } = require('../config/database');

const HEAVY_QUERY = `
  SELECT COUNT(*) AS total
  FROM (
    SELECT TOP 40000 ABS(CHECKSUM(NEWID())) AS n
    FROM sys.objects o1
    CROSS JOIN sys.objects o2
    CROSS JOIN sys.objects o3
  ) heavy
`;

async function runWorker(stopAt) {
  const pool = await getPool();

  while (Date.now() < stopAt) {
    await pool.request().query(HEAVY_QUERY);
  }
}

async function simularCpuSql({ durationSeconds = 60, workers = 4 } = {}) {
  const safeDuration = Math.min(Math.max(Number(durationSeconds) || 60, 15), 180);
  const safeWorkers = Math.min(Math.max(Number(workers) || 4, 1), 8);
  const stopAt = Date.now() + safeDuration * 1000;

  const tasks = Array.from({ length: safeWorkers }, () => runWorker(stopAt));
  await Promise.all(tasks);

  return {
    durationSeconds: safeDuration,
    workers: safeWorkers,
    message: `Carga no Azure SQL executada por ${safeDuration}s com ${safeWorkers} workers`
  };
}

module.exports = { simularCpuSql };
