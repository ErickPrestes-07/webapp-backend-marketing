IF OBJECT_ID('dbo.Matriculas', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Matriculas (
        MatriculaID INT IDENTITY(1,1) PRIMARY KEY,
        AlunoNome NVARCHAR(100) NOT NULL,
        AlunoEmail NVARCHAR(100) NOT NULL,
        CursoID INT NOT NULL,
        CursoNome NVARCHAR(100) NOT NULL,
        DataMatricula DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        Status NVARCHAR(20) NOT NULL DEFAULT 'Pendente',
        Periodo NVARCHAR(10) NOT NULL,
        AnoLetivo INT NOT NULL
    );
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Matriculas_Status')
BEGIN
    CREATE INDEX IX_Matriculas_Status ON dbo.Matriculas(Status);
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Matriculas_Periodo_AnoLetivo')
BEGIN
    CREATE INDEX IX_Matriculas_Periodo_AnoLetivo ON dbo.Matriculas(Periodo, AnoLetivo);
END;
