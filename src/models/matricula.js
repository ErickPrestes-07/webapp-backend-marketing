const { sql, getPool } = require('../config/database');

function buildFilterConditions({ nome, status, dataInicio, dataFim }, request) {
  const conditions = [];

  if (nome) {
    request.input('nome', sql.NVarChar(100), `%${nome}%`);
    conditions.push('nome LIKE @nome');
  }

  if (status) {
    request.input('status', sql.NVarChar(20), status);
    conditions.push('status = @status');
  }

  if (dataInicio) {
    request.input('dataInicio', sql.DateTime2, dataInicio);
    conditions.push('dataCriacao >= @dataInicio');
  }

  if (dataFim) {
    request.input('dataFim', sql.DateTime2, dataFim);
    conditions.push('dataCriacao <= @dataFim');
  }

  return conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
}

function sanitizePage(value, fallback = 1) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : fallback;
}

function sanitizeLimit(value, fallback = 10) {
  const limit = Number(value);
  if (Number.isInteger(limit) && limit > 0 && limit <= 100) {
    return limit;
  }
  return fallback;
}

const selectColumns = `
  id,
  nome,
  email,
  status,
  dataCriacao
`;

class Matricula {
  static async listarTodas(filters = {}) {
    const pool = await getPool();
    const page = sanitizePage(filters.page, 1);
    const limit = sanitizeLimit(filters.limit, 10);
    const offset = (page - 1) * limit;

    const countRequest = pool.request();
    const listRequest = pool.request();

    const where = buildFilterConditions(filters, countRequest);
    buildFilterConditions(filters, listRequest);

    const countSql = `SELECT COUNT(*) AS total FROM Matriculas ${where}`;
    const countResult = await countRequest.query(countSql);
    const total = countResult.recordset[0]?.total || 0;

    listRequest.input('offset', sql.Int, offset);
    listRequest.input('limit', sql.Int, limit);

    const result = await listRequest.query(`
      SELECT ${selectColumns}
      FROM Matriculas
      ${where}
      ORDER BY dataCriacao DESC
      OFFSET @offset ROWS
      FETCH NEXT @limit ROWS ONLY
    `);

    return {
      records: result.recordset,
      total
    };
  }

  static async buscarPorId(id) {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, Number(id))
      .query(`SELECT ${selectColumns} FROM Matriculas WHERE id = @id`);

    return result.recordset[0];
  }

  static async criar(dados) {
    const pool = await getPool();
    const result = await pool.request()
      .input('nome', sql.NVarChar(100), dados.nome)
      .input('email', sql.NVarChar(100), dados.email)
      .input('status', sql.NVarChar(20), dados.status)
      .query(`
        INSERT INTO Matriculas (nome, email, status, dataCriacao)
        OUTPUT inserted.id, inserted.nome, inserted.email, inserted.status, inserted.dataCriacao
        VALUES (@nome, @email, @status, GETDATE())
      `);

    return result.recordset[0];
  }

  static async atualizar(id, dados) {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, Number(id))
      .input('status', sql.NVarChar(20), dados.status)
      .query(`
        UPDATE Matriculas
        SET status = @status
        OUTPUT inserted.id, inserted.nome, inserted.email, inserted.status, inserted.dataCriacao
        WHERE id = @id
      `);

    return result.recordset[0];
  }

  static async deletar(id) {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, Number(id))
      .query('DELETE FROM Matriculas WHERE id = @id');

    return { deleted: result.rowsAffected[0] > 0 };
  }
}

module.exports = Matricula;
