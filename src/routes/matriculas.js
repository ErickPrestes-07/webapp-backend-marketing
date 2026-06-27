const express = require('express');
const Matricula = require('../models/matricula');

const router = express.Router();
const validStatuses = ['ativo', 'inativo', 'pendente', 'confirmada', 'cancelada'];

function sanitizeString(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function parsePositiveInteger(value) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

function buildErrorResponse(errors) {
  return {
    success: false,
    message: 'Dados invalidos',
    data: null,
    error: Array.isArray(errors) ? errors.join('; ') : errors
  };
}

router.get('/', async (req, res, next) => {
  try {
    const page = parsePositiveInteger(req.query.page) || 1;
    const limit = parsePositiveInteger(req.query.limit) || 10;

    const filters = {
      nome: sanitizeString(req.query.nome),
      status: sanitizeString(req.query.status),
      dataInicio: sanitizeString(req.query.dataInicio),
      dataFim: sanitizeString(req.query.dataFim),
      page,
      limit
    };

    const result = await Matricula.listarTodas(filters);
    res.json({
      success: true,
      message: 'Matriculas listadas com sucesso',
      data: result.records,
      pagination: {
        page,
        limit,
        total: result.total
      },
      error: null
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInteger(req.params.id);
    if (!id) {
      return res.status(400).json(buildErrorResponse(['ID invalido, deve ser um numero inteiro positivo']));
    }

    const matricula = await Matricula.buscarPorId(id);
    if (!matricula) {
      return res.status(404).json({ success: false, message: 'Matricula nao encontrada', data: null, error: 'Not found' });
    }

    res.json({ success: true, message: 'Matricula encontrada', data: matricula, pagination: null, error: null });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const nome = sanitizeString(req.body.nome);
    const email = sanitizeString(req.body.email);
    const status = sanitizeString(req.body.status) || 'ativo';

    const errors = [];
    if (!nome) errors.push('nome e obrigatorio');
    if (!email) {
      errors.push('email e obrigatorio');
    } else if (!isValidEmail(email)) {
      errors.push('email invalido');
    }
    if (status && !validStatuses.includes(status.toLowerCase())) {
      errors.push(`status invalido. Valores permitidos: ${validStatuses.join(', ')}`);
    }

    if (errors.length) {
      return res.status(400).json(buildErrorResponse(errors));
    }

    const matricula = await Matricula.criar({
      nome,
      email,
      status: status.toLowerCase()
    });

    res.status(201).json({
      success: true,
      message: 'Matricula criada com sucesso',
      data: matricula,
      pagination: null,
      error: null
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInteger(req.params.id);
    if (!id) {
      return res.status(400).json(buildErrorResponse(['ID invalido, deve ser um numero inteiro positivo']));
    }

    const status = sanitizeString(req.body.status);
    if (!status) {
      return res.status(400).json(buildErrorResponse(['status e obrigatorio']));
    }
    if (!validStatuses.includes(status.toLowerCase())) {
      return res.status(400).json(buildErrorResponse([`status invalido. Valores permitidos: ${validStatuses.join(', ')}`]));
    }

    const existing = await Matricula.buscarPorId(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Matricula nao encontrada', data: null, error: 'Not found' });
    }

    const matricula = await Matricula.atualizar(id, { status: status.toLowerCase() });
    if (!matricula) {
      return res.status(404).json({ success: false, message: 'Matricula nao encontrada', data: null, error: 'Not found' });
    }

    res.json({ success: true, message: 'Status atualizado com sucesso', data: matricula, pagination: null, error: null });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = parsePositiveInteger(req.params.id);
    if (!id) {
      return res.status(400).json(buildErrorResponse(['ID invalido, deve ser um numero inteiro positivo']));
    }

    const existing = await Matricula.buscarPorId(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Matricula nao encontrada', data: null, error: 'Not found' });
    }

    const resultado = await Matricula.deletar(id);
    if (!resultado.deleted) {
      return res.status(404).json({ success: false, message: 'Matricula nao encontrada', data: null, error: 'Not found' });
    }

    res.json({ success: true, message: 'Matricula removida com sucesso', data: null, pagination: null, error: null });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
