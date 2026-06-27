const { ServiceBusClient } = require("@azure/service-bus");
const sql = require("mssql");
require("dotenv").config();

// Configurações do Banco vindas do .env
const sqlConfig = {
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    server: process.env.SQL_SERVER, 
    database: process.env.SQL_DATABASE,
    options: {
        encrypt: process.env.SQL_ENCRYPT === 'true', // Converte a string do .env para booleano
        trustServerCertificate: process.env.SQL_TRUST_SERVER_CERTIFICATE === 'true' 
    }
};

const connectionString = process.env.SERVICEBUS_CONNECTION_STRING;
const queueName = process.env.QUEUE_NAME || "fila-matriculas";

async function processarFila() {
    const sbClient = new ServiceBusClient(connectionString);
    const receiver = sbClient.createReceiver(queueName);

    console.log("Connecting to SQL Server...");
    const pool = await sql.connect(sqlConfig);
    console.log("Connected to SQL Server! Waiting for messages on Service Bus...");

    const msnHandler = async (messageReceived) => {
        const matricula = messageReceived.body;
        console.log(`Message received from queue: ${JSON.stringify(matricula)}`);

        try {
            // Executa a Query para salvar no banco de dados Azure
            const result = await pool.request()
                .input('idAluno', sql.Int, matricula.idAluno)
                .input('nomeAluno', sql.VarChar, matricula.nomeAluno)
                .input('curso', sql.VarChar, matricula.curso)
                .input('dataMatricula', sql.VarChar, matricula.dataMatricula)
                .query(`INSERT INTO Matriculas (IdAluno, NomeAluno, Curso, DataMatricula) 
                        VALUES (@idAluno, @nomeAluno, @curso, @dataMatricula)`);
            
            console.log(`Matrícula do aluno ${matricula.nomeAluno} salva no SQL Server com sucesso!`);
            
            // Remove a mensagem da fila pois foi processada corretamente
            await receiver.completeMessage(messageReceived);
        } catch (dbError) {
            console.error("Error saving to database:", dbError);
            // Abandona a mensagem para que ela volte para a fila e tente novamente
            await receiver.abandonMessage(messageReceived);
        }
    };

    const errorHandler = async (error) => {
        console.error("Error in message receiver:", error);
    };

    receiver.subscribe({
        processMessage: msnHandler,
        processError: errorHandler
    });
}

processarFila().catch((err) => {
    console.error("Critical error in Consumer:", err);
});
