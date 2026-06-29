const state = {
  matriculas: [],
  filters: { nome: '', status: '', dataInicio: '', dataFim: '' },
  pagination: { page: 1, limit: 10, total: 0 },
  loading: false,
  lastUpdated: null
};

const statuses = ['ativo', 'inativo', 'pendente'];

const elements = {
  table: document.querySelector('#matriculasTable'),
  emptyState: document.querySelector('#emptyState'),
  filtersForm: document.querySelector('#filtersForm'),
  createForm: document.querySelector('#createForm'),
  message: document.querySelector('#message'),
  refreshButton: document.querySelector('#refreshButton'),
  clearFiltersButton: document.querySelector('#clearFiltersButton'),
  systemStatus: document.querySelector('#systemStatus'),
  metricTotal: document.querySelector('#metricTotal'),
  metricActive: document.querySelector('#metricActive'),
  metricInactive: document.querySelector('#metricInactive'),
  metricPending: document.querySelector('#metricPending'),
  lastUpdated: document.querySelector('#lastUpdated'),
  pagination: document.querySelector('#pagination'),
  prevPage: document.querySelector('#prevPage'),
  nextPage: document.querySelector('#nextPage'),
  pageInfo: document.querySelector('#pageInfo'),
  loadingOverlay: document.querySelector('#loadingOverlay'),
  confirmModal: document.querySelector('#confirmModal'),
  confirmMessage: document.querySelector('#confirmMessage'),
  confirmCancel: document.querySelector('#confirmCancel'),
  confirmAccept: document.querySelector('#confirmAccept'),
  monitorStatusBadge: document.querySelector('#monitorStatusBadge'),
  triggerErrorAlert: document.querySelector('#triggerErrorAlert'),
  triggerCpuAlert: document.querySelector('#triggerCpuAlert'),
  triggerCpuSqlAlert: document.querySelector('#triggerCpuSqlAlert'),
  cpuDuration: document.querySelector('#cpuDuration'),
  cpuSqlDuration: document.querySelector('#cpuSqlDuration'),
  monitorLogList: document.querySelector('#monitorLogList')
};

function sanitizeString(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function capitalize(value) {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatDate(value) {
  if (!value) return 'Sem data';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Sem data';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
}

function setLoading(active) {
  state.loading = active;
  if (elements.loadingOverlay) {
    elements.loadingOverlay.hidden = !active;
  }
  const controls = document.querySelectorAll('button, input, select');
  controls.forEach((control) => {
    if (control.closest('.modal')) return;
    if (control === elements.confirmAccept || control === elements.confirmCancel) return;
    control.disabled = active;
  });
}

function setMessage(text, type = 'success') {
  if (!elements.message) return;
  elements.message.hidden = false;
  elements.message.className = `message ${type}`;
  elements.message.textContent = text;
}

function clearMessage() {
  if (!elements.message) return;
  elements.message.hidden = true;
  elements.message.textContent = '';
}

function updateLastUpdated() {
  if (!elements.lastUpdated) return;
  if (!state.lastUpdated) {
    elements.lastUpdated.textContent = 'Última atualização: --';
    return;
  }
  const date = new Date(state.lastUpdated);
  elements.lastUpdated.textContent = `Última atualização: ${formatDate(date.toISOString())} ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestJson(url, options = {}, retries = 2) {
  const payloadOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const response = await fetch(url, { ...payloadOptions, signal: controller.signal });
    clearTimeout(timeout);

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload.message || payload.error || `Erro na requisicao: ${response.status}`;
      throw new Error(message);
    }

    return payload;
  } catch (error) {
    if (retries > 0 && (error.name === 'AbortError' || error.message.toLowerCase().includes('network') || error.message.toLowerCase().includes('timeout'))) {
      await sleep(500 * (3 - retries));
      return requestJson(url, options, retries - 1);
    }
    throw new Error(error.message || 'Nao foi possivel completar a requisicao');
  }
}

function buildQuery(filters) {
  const params = new URLSearchParams();
  if (filters.nome) params.set('nome', filters.nome);
  if (filters.status) params.set('status', filters.status);
  if (filters.dataInicio) params.set('dataInicio', filters.dataInicio);
  if (filters.dataFim) params.set('dataFim', filters.dataFim);
  params.set('page', state.pagination.page);
  params.set('limit', state.pagination.limit);
  return params.toString() ? `?${params.toString()}` : '';
}

function updateMetrics() {
  const total = state.pagination.total;
  const active = state.matriculas.filter((item) => item.status === 'ativo').length;
  const inactive = state.matriculas.filter((item) => item.status === 'inativo').length;
  const pending = state.matriculas.filter((item) => item.status === 'pendente').length;

  elements.metricTotal.textContent = total;
  elements.metricActive.textContent = active;
  elements.metricInactive.textContent = inactive;
  elements.metricPending.textContent = pending;
}

function renderPagination() {
  const totalPages = Math.max(Math.ceil(state.pagination.total / state.pagination.limit), 1);
  elements.pageInfo.textContent = `Página ${state.pagination.page} de ${totalPages}`;
  elements.prevPage.disabled = state.pagination.page <= 1 || state.loading;
  elements.nextPage.disabled = state.pagination.page >= totalPages || state.loading;
  elements.pagination.hidden = totalPages <= 1;
}

function renderRows() {
  elements.table.innerHTML = '';
  elements.emptyState.hidden = state.matriculas.length > 0;

  state.matriculas.forEach((matricula) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${matricula.id}</td>
      <td>${matricula.nome}</td>
      <td>${matricula.email}</td>
      <td>${capitalize(matricula.status)}</td>
      <td>${formatDate(matricula.dataCriacao)}</td>
      <td>
        <select class="status-select" data-id="${matricula.id}" data-current-status="${matricula.status}">
          ${statuses.map((status) => `<option value="${status}" ${status === matricula.status ? 'selected' : ''}>${capitalize(status)}</option>`).join('')}
        </select>
        <button class="danger-action" type="button" data-delete="${matricula.id}">Remover</button>
      </td>
    `;
    elements.table.appendChild(row);
  });
}

async function loadMatriculas({ keepPage = false } = {}) {
  if (!keepPage) {
    state.pagination.page = 1;
  }

  setLoading(true);
  clearMessage();

  try {
    const payload = await requestJson(`/api/matriculas${buildQuery(state.filters)}`);
    state.matriculas = payload.data || [];
    state.pagination.total = payload.pagination?.total || 0;
    state.pagination.page = payload.pagination?.page || state.pagination.page;
    state.pagination.limit = payload.pagination?.limit || state.pagination.limit;
    state.lastUpdated = new Date().toISOString();
    updateMetrics();
    renderRows();
    renderPagination();
    updateLastUpdated();
  } catch (error) {
    setMessage(error.message, 'error');
  } finally {
    setLoading(false);
  }
}

function appendMonitorLog(text, type = 'info') {
  if (!elements.monitorLogList) return;

  const item = document.createElement('li');
  item.className = `monitor-log-item ${type}`;
  const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  item.textContent = `[${time}] ${text}`;
  elements.monitorLogList.prepend(item);

  while (elements.monitorLogList.children.length > 8) {
    elements.monitorLogList.removeChild(elements.monitorLogList.lastChild);
  }
}

function setMonitorBadge(active, text) {
  if (!elements.monitorStatusBadge) return;
  elements.monitorStatusBadge.textContent = text;
  elements.monitorStatusBadge.className = `monitor-badge ${active ? 'active' : 'inactive'}`;
}

async function loadMonitorStatus() {
  try {
    const payload = await requestJson('/api/monitoramento/status');
    if (payload.applicationInsights) {
      setMonitorBadge(true, 'Application Insights ativo');
      appendMonitorLog('Telemetria conectada ao Azure. Testes serao registrados no Monitor.', 'success');
    } else {
      setMonitorBadge(false, 'Telemetria invalida');
      appendMonitorLog(payload.message || payload.telemetriaConfigurada?.reason || 'Connection string invalida.', 'warning');
    }
  } catch (error) {
    setMonitorBadge(false, 'Status indisponivel');
    appendMonitorLog(`Nao foi possivel verificar o monitoramento: ${error.message}`, 'error');
  }
}

function setButtonBusy(button, active) {
  if (!button) return;
  button.disabled = active;
  button.setAttribute('aria-busy', active ? 'true' : 'false');
}

async function triggerErrorAlert() {
  setButtonBusy(elements.triggerErrorAlert, true);
  appendMonitorLog('Disparando simulacao de erro 5xx...', 'info');

  try {
    const response = await fetch('/simular-erro');
    const payload = await response.json().catch(() => ({}));

    if (response.status >= 500) {
      appendMonitorLog('Erro 5xx gerado com sucesso. Verifique Failures no Application Insights e alertas no Azure Monitor.', 'success');
      setMessage('Alerta de erro disparado. Confira o Azure Monitor em alguns minutos.', 'success');
      return;
    }

    throw new Error(payload.message || `Resposta inesperada: HTTP ${response.status}`);
  } catch (error) {
    if (error.message.includes('500') || error.message.toLowerCase().includes('erro interno')) {
      appendMonitorLog('Erro 5xx gerado com sucesso. Verifique Failures no Application Insights.', 'success');
      setMessage('Alerta de erro disparado. Confira o Azure Monitor em alguns minutos.', 'success');
      return;
    }
    appendMonitorLog(`Falha ao disparar erro 5xx: ${error.message}`, 'error');
    setMessage(error.message, 'error');
  } finally {
    setButtonBusy(elements.triggerErrorAlert, false);
  }
}

async function triggerCpuAlert() {
  const rawDuration = Number(elements.cpuDuration?.value || 30);
  const duration = Number.isFinite(rawDuration) ? Math.min(Math.max(rawDuration, 10), 120) : 30;

  setButtonBusy(elements.triggerCpuAlert, true);
  appendMonitorLog(`Iniciando simulacao de CPU do app por ${duration}s em segundo plano...`, 'info');

  try {
    const response = await fetch(`/simular-cpu?seconds=${duration}`);
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.message || `Erro na requisicao: ${response.status}`);
    }

    appendMonitorLog(payload.message || `Carga de CPU do app iniciada (${duration}s).`, 'success');
    setMessage('CPU do app rodando em segundo plano. Voce ja pode disparar outros testes.', 'success');
  } catch (error) {
    appendMonitorLog(`Falha ao disparar carga de CPU do app: ${error.message}`, 'error');
    setMessage(error.message, 'error');
  } finally {
    setButtonBusy(elements.triggerCpuAlert, false);
  }
}

async function triggerCpuSqlAlert() {
  const rawDuration = Number(elements.cpuSqlDuration?.value || 60);
  const duration = Number.isFinite(rawDuration) ? Math.min(Math.max(rawDuration, 15), 180) : 60;

  setButtonBusy(elements.triggerCpuSqlAlert, true);
  appendMonitorLog(`Iniciando carga no Azure SQL por ${duration}s (alerta-cpu-banco)...`, 'info');

  try {
    const response = await fetch(`/simular-cpu-sql?seconds=${duration}&workers=4`);
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.message || payload.error || `Erro na requisicao: ${response.status}`);
    }

    appendMonitorLog(
      payload.message || `Carga SQL iniciada. Verifique cpu_percent em db-matriculas-pucpr no Azure Monitor.`,
      'success'
    );
    setMessage('CPU do SQL rodando em segundo plano. Voce ja pode disparar outros testes.', 'success');
  } catch (error) {
    appendMonitorLog(`Falha ao disparar carga no SQL: ${error.message}`, 'error');
    setMessage(error.message, 'error');
  } finally {
    setButtonBusy(elements.triggerCpuSqlAlert, false);
  }
}

async function checkHealth() {
  const dot = elements.systemStatus.querySelector('.status-dot');
  const title = elements.systemStatus.querySelector('strong');
  const detail = elements.systemStatus.querySelector('span:not(.status-dot)');

  dot.className = 'status-dot checking';
  title.textContent = 'Verificando';
  detail.textContent = 'Conexao com o banco';

  try {
    const health = await requestJson('/health');
    dot.className = 'status-dot healthy';
    title.textContent = 'Online';
    detail.textContent = health.database === 'connected' ? 'Banco conectado' : 'API disponivel';
  } catch (error) {
    dot.className = 'status-dot unhealthy';
    title.textContent = 'Indisponivel';
    detail.textContent = 'Verifique a conexao SQL';
  }
}

function openConfirmModal(message, onConfirm) {
  elements.confirmMessage.textContent = message;
  elements.confirmModal.classList.remove('hidden');
  elements.confirmModal.setAttribute('aria-hidden', 'false');

  elements.confirmAccept.onclick = () => {
    elements.confirmModal.classList.add('hidden');
    elements.confirmModal.setAttribute('aria-hidden', 'true');
    onConfirm();
  };
  elements.confirmCancel.onclick = () => {
    elements.confirmModal.classList.add('hidden');
    elements.confirmModal.setAttribute('aria-hidden', 'true');
  };
}

elements.filtersForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(elements.filtersForm);
  state.filters = {
    nome: sanitizeString(formData.get('nome')),
    status: sanitizeString(formData.get('status')),
    dataInicio: sanitizeString(formData.get('dataInicio')),
    dataFim: sanitizeString(formData.get('dataFim'))
  };
  await loadMatriculas();
});

elements.clearFiltersButton.addEventListener('click', async () => {
  elements.filtersForm.reset();
  state.filters = { nome: '', status: '', dataInicio: '', dataFim: '' };
  await loadMatriculas();
});

elements.createForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage();

  const formData = new FormData(elements.createForm);
  const data = {
    nome: sanitizeString(formData.get('nome')),
    email: sanitizeString(formData.get('email')),
    status: sanitizeString(formData.get('status')) || 'ativo'
  };

  if (!data.nome) {
    setMessage('Nome do aluno e obrigatorio.', 'error');
    return;
  }
  if (!data.email || !isValidEmail(data.email)) {
    setMessage('Email invalido. Informe um email valido.', 'error');
    return;
  }

  setLoading(true);

  try {
    await requestJson('/api/matriculas', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    elements.createForm.reset();
    setMessage('Matricula cadastrada com sucesso.');
    await loadMatriculas({ keepPage: true });
  } catch (error) {
    setMessage(error.message, 'error');
  } finally {
    setLoading(false);
  }
});

elements.table.addEventListener('change', async (event) => {
  const select = event.target.closest('.status-select');
  if (!select) return;

  const id = Number(select.dataset.id);
  const newStatus = select.value;
  const currentStatus = select.dataset.currentStatus || '';
  const confirmed = window.confirm(`Alterar o status de ${capitalize(currentStatus)} para ${capitalize(newStatus)}?`);
  if (!confirmed) {
    select.value = currentStatus;
    return;
  }

  setLoading(true);
  clearMessage();

  try {
    const payload = await requestJson(`/api/matriculas/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus })
    });
    state.matriculas = state.matriculas.map((item) => (item.id === id ? { ...item, status: payload.data.status } : item));
    setMessage('Status atualizado com sucesso.');
    renderRows();
    updateMetrics();
  } catch (error) {
    setMessage(error.message, 'error');
    await loadMatriculas({ keepPage: true });
  } finally {
    setLoading(false);
  }
});

elements.table.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-delete]');
  if (!button) return;

  openConfirmModal('Tem certeza que deseja remover esta matricula?', async () => {
    setLoading(true);
    clearMessage();

    try {
      await requestJson(`/api/matriculas/${Number(button.dataset.delete)}`, {
        method: 'DELETE'
      });
      state.matriculas = state.matriculas.filter((item) => item.id !== Number(button.dataset.delete));
      state.pagination.total = Math.max(state.pagination.total - 1, 0);
      renderRows();
      renderPagination();
      updateMetrics();
      setMessage('Matricula removida com sucesso.');
    } catch (error) {
      setMessage(error.message, 'error');
      await loadMatriculas({ keepPage: true });
    } finally {
      setLoading(false);
    }
  });
});

elements.prevPage.addEventListener('click', async () => {
  if (state.pagination.page <= 1) return;
  state.pagination.page -= 1;
  await loadMatriculas({ keepPage: true });
});

elements.nextPage.addEventListener('click', async () => {
  const totalPages = Math.max(Math.ceil(state.pagination.total / state.pagination.limit), 1);
  if (state.pagination.page >= totalPages) return;
  state.pagination.page += 1;
  await loadMatriculas({ keepPage: true });
});

elements.refreshButton.addEventListener('click', async () => {
  await loadMatriculas({ keepPage: true });
  await checkHealth();
});

elements.triggerErrorAlert?.addEventListener('click', triggerErrorAlert);
elements.triggerCpuAlert?.addEventListener('click', triggerCpuAlert);
elements.triggerCpuSqlAlert?.addEventListener('click', triggerCpuSqlAlert);

loadMatriculas();
checkHealth();
loadMonitorStatus();
