const { parentPort, workerData } = require('worker_threads');

const durationSeconds = workerData?.durationSeconds || 30;
const end = Date.now() + durationSeconds * 1000;

while (Date.now() < end) {
  Math.random() * Math.random();
}

parentPort?.postMessage({ done: true, durationSeconds });
