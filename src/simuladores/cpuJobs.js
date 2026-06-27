const { Worker } = require('worker_threads');
const path = require('path');

let sqlJobRunning = false;

function runCpuAppInBackground(durationSeconds) {
  const worker = new Worker(path.join(__dirname, 'cpuAppWorker.js'), {
    workerData: { durationSeconds }
  });

  worker.on('error', (error) => {
    console.error('Erro no worker de CPU do app:', error.message);
  });

  worker.unref();
}

async function runCpuSqlInBackground(options) {
  if (sqlJobRunning) {
    return { alreadyRunning: true };
  }

  sqlJobRunning = true;

  try {
    const { simularCpuSql } = require('./cpuSql');
    return await simularCpuSql(options);
  } finally {
    sqlJobRunning = false;
  }
}

function isSqlJobRunning() {
  return sqlJobRunning;
}

module.exports = {
  runCpuAppInBackground,
  runCpuSqlInBackground,
  isSqlJobRunning
};
