IF OBJECT_ID('dbo.Matriculas', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Matriculas (
        id INT IDENTITY(1,1) PRIMARY KEY,
        nome NVARCHAR(100) NOT NULL,
        email NVARCHAR(100) NOT NULL,
        status NVARCHAR(20) NOT NULL DEFAULT 'ativo',
        dataCriacao DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Matriculas_Status')
BEGIN
    CREATE INDEX IX_Matriculas_Status ON dbo.Matriculas(status);
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Matriculas_Nome')
BEGIN
    CREATE INDEX IX_Matriculas_Nome ON dbo.Matriculas(nome);
END;
