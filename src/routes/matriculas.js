const express = require('express');
const Matricula = require('../models/matricula');

const router = express.Router();
const statusesPermitidos = ['Pendente', 'Confirmada', 'Cancelada'];

function validarCriacao(dados) {
  const obrigatorios = ['alunoNome', 'alunoEmail', 'cursoId', 'cursoNome', 'periodo', 'anoLetivo'];
  const ausentes = obrigatorios.filter((campo) => dados[campo] === undefined || dados[campo] === '');

  if (ausentes.length) {
    return `Campos obrigatorios ausentes: ${ausentes.join(', ')}`;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.alunoEmail)) {
    return 'Email do aluno invalido';
  }

  return null;
}

router.get('/', async (req, res) => {
  try {
    const matriculas = await Matricula.listarTodas(req.query);
    res.json({ success: true, count: matriculas.length, data: matriculas });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const matricula = await Matricula.buscarPorId(req.params.id);

    if (!matricula) {
      return res.status(404).json({ success: false, message: 'Matricula nao encontrada' });
    }

    res.json({ success: true, data: matricula });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const erroValidacao = validarCriacao(req.body);
    if (erroValidacao) {
      return res.status(400).json({ success: false, error: erroValidacao });
    }

    const matricula = await Matricula.criar(req.body);
    res.status(201).json({ success: true, data: matricula });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (!statusesPermitidos.includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        error: `Status invalido. Use: ${statusesPermitidos.join(', ')}`
      });
    }

    const matricula = await Matricula.atualizar(req.params.id, req.body);
    if (!matricula) {
      return res.status(404).json({ success: false, message: 'Matricula nao encontrada' });
    }

    res.json({ success: true, data: matricula });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const resultado = await Matricula.deletar(req.params.id);
    if (!resultado.deleted) {
      return res.status(404).json({ success: false, message: 'Matricula nao encontrada' });
    }

    res.json({ success: true, message: 'Matricula removida' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
