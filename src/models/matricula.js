const { sql, getPool } = require('../config/database');

class Matricula {
  static async listarTodas(filtros = {}) {
    const pool = await getPool();
    const request = pool.request();
    const conditions = [];

    if (filtros.status) {
      conditions.push('Status = @status');
      request.input('status', sql.NVarChar(20), filtros.status);
    }

    if (filtros.periodo) {
      conditions.push('Periodo = @periodo');
      request.input('periodo', sql.NVarChar(10), filtros.periodo);
    }

    if (filtros.ano) {
      conditions.push('AnoLetivo = @ano');
      request.input('ano', sql.Int, Number(filtros.ano));
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await request.query(`
      SELECT *
      FROM Matriculas
      ${where}
      ORDER BY DataMatricula DESC
    `);

    return result.recordset;
  }

  static async buscarPorId(id) {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, Number(id))
      .query('SELECT * FROM Matriculas WHERE MatriculaID = @id');

    return result.recordset[0];
  }

  static async criar(dados) {
    const pool = await getPool();
    const result = await pool.request()
      .input('nome', sql.NVarChar(100), dados.alunoNome)
      .input('email', sql.NVarChar(100), dados.alunoEmail)
      .input('cursoId', sql.Int, Number(dados.cursoId))
      .input('cursoNome', sql.NVarChar(100), dados.cursoNome)
      .input('periodo', sql.NVarChar(10), dados.periodo)
      .input('ano', sql.Int, Number(dados.anoLetivo))
      .query(`
        INSERT INTO Matriculas (AlunoNome, AlunoEmail, CursoID, CursoNome, Periodo, AnoLetivo)
        OUTPUT INSERTED.*
        VALUES (@nome, @email, @cursoId, @cursoNome, @periodo, @ano)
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
        SET Status = @status
        OUTPUT INSERTED.*
        WHERE MatriculaID = @id
      `);

    return result.recordset[0];
  }

  static async deletar(id) {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, Number(id))
      .query('DELETE FROM Matriculas WHERE MatriculaID = @id');

    return { deleted: result.rowsAffected[0] > 0 };
  }
}

module.exports = Matricula;
